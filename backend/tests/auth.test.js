// Tests registration, login, logout and sessions through real HTTP requests.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { prisma } from '../src/lib/prisma.js';

const app = createApp();
const PASSWORD = 'correct-horse-9';

// Every email made here has the same ending, so cleaning up is easy
const emailEnding = `-${randomUUID()}@example.test`;

after(async () => {
  await prisma.user.deleteMany({ where: { email: { endsWith: emailEnding } } });
  await prisma.$disconnect();
});

// Sends a POST the way our own frontend would
function post(path, body, cookie) {
  const req = request(app).post(`/api/auth/${path}`).set('Origin', env.frontendOrigin);
  if (cookie) {
    req.set('Cookie', cookie);
  }
  return req.send(body);
}

function getMe(cookie) {
  const req = request(app).get('/api/auth/me');
  if (cookie) {
    req.set('Cookie', cookie);
  }
  return req;
}

function newAccount(name) {
  return { name, email: `${name}${emailEnding}`, password: PASSWORD, confirmPassword: PASSWORD };
}

// "knowbase_session=abc; Path=/; HttpOnly" -> "knowbase_session=abc"
function cookieFrom(response) {
  return response.headers['set-cookie'][0].split(';')[0];
}

test('register creates the account, logs in and keeps the password secret', async () => {
  const account = newAccount('anna');
  const response = await post('register', { ...account, email: `  ${account.email.toUpperCase()} ` });

  assert.equal(response.status, 201);
  // Spaces removed and lowercased
  assert.equal(response.body.user.email, account.email);
  assert.deepEqual(Object.keys(response.body.user).sort(), ['cloudAiEnabled', 'email', 'id', 'name', 'role']);

  const cookie = response.headers['set-cookie'][0];
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=Lax/);

  // The database holds a bcrypt hash, and only a hash of the token
  const saved = await prisma.user.findUnique({ where: { email: account.email }, include: { sessions: true } });
  assert.match(saved.passwordHash, /^\$2b\$12\$/);
  assert.ok(!cookie.includes(saved.sessions[0].tokenHash));

  const me = await getMe(cookieFrom(response));
  assert.equal(me.status, 200);
  assert.equal(me.body.user.email, account.email);
});

test('the same email is rejected, even with different capital letters', async () => {
  const account = newAccount('ben');
  await post('register', account);
  const response = await post('register', { ...account, email: account.email.toUpperCase() });

  assert.equal(response.status, 409);
  assert.equal(response.body.error.code, 'EMAIL_TAKEN');
});

test('two sign-ups at the same moment create only one account', async () => {
  const account = newAccount('cara');
  const responses = await Promise.all([post('register', account), post('register', account)]);

  assert.deepEqual(responses.map((r) => r.status).sort(), [201, 409]);
});

test('invalid registration data gives a message for each field', async () => {
  const response = await post('register', { name: ' ', email: 'nope', password: 'short', confirmPassword: 'other' });
  assert.equal(response.status, 400);
  assert.deepEqual(Object.keys(response.body.error.fields).sort(), ['confirmPassword', 'email', 'name', 'password']);

  const mismatch = await post('register', { ...newAccount('dan'), confirmPassword: 'something-else' });
  assert.equal(mismatch.status, 400);
  assert.ok(mismatch.body.error.fields.confirmPassword);

  // 37 two-byte letters = 74 bytes, more than bcrypt can use
  const longPassword = 'é'.repeat(37);
  const tooLong = await post('register', { ...newAccount('dan'), password: longPassword, confirmPassword: longPassword });
  assert.equal(tooLong.status, 400);

  const noBody = await post('register');
  assert.equal(noBody.status, 400);
});

test('a wrong password and an unknown email get exactly the same answer', async () => {
  const account = newAccount('eva');
  await post('register', account);

  const wrongPassword = await post('login', { email: account.email, password: 'wrong-password' });
  const unknownEmail = await post('login', { email: `nobody${emailEnding}`, password: PASSWORD });

  assert.equal(wrongPassword.status, 401);
  assert.equal(unknownEmail.status, 401);
  assert.deepEqual(wrongPassword.body, unknownEmail.body);
  assert.equal(wrongPassword.headers['set-cookie'], undefined);
});

test('logging out really ends the session, even for a copied cookie', async () => {
  const account = newAccount('finn');
  await post('register', account);
  const firstBrowser = cookieFrom(await post('login', { email: account.email, password: PASSWORD }));
  const secondBrowser = cookieFrom(await post('login', { email: account.email, password: PASSWORD }));

  const logout = await post('logout', undefined, firstBrowser);
  assert.equal(logout.status, 204);

  assert.equal((await getMe(firstBrowser)).status, 401);
  // Other browsers stay logged in
  assert.equal((await getMe(secondBrowser)).status, 200);
});

test('missing, fake and expired sessions are rejected', async () => {
  assert.equal((await getMe()).status, 401);
  assert.equal((await getMe('knowbase_session=made-up')).status, 401);

  const account = newAccount('gina');
  const registered = await post('register', account);
  await prisma.session.updateMany({
    where: { userId: registered.body.user.id },
    data: { expiresAt: new Date(Date.now() - 1000) },
  });
  assert.equal((await getMe(cookieFrom(registered))).status, 401);
});

test('requests from other websites are blocked', async () => {
  const body = { email: `hugo${emailEnding}`, password: PASSWORD };

  const otherSite = await request(app).post('/api/auth/login').set('Origin', 'https://evil.example').send(body);
  assert.equal(otherSite.status, 403);

  const noOrigin = await request(app).post('/api/auth/login').send(body);
  assert.equal(noOrigin.status, 403);
});

test('the set-password command changes the password and logs out everywhere', async () => {
  const account = newAccount('jack');
  const oldCookie = cookieFrom(await post('register', account));

  function run(email, ...typedLines) {
    return spawnSync(process.execPath, ['scripts/setPassword.js', email], {
      encoding: 'utf8',
      input: typedLines.map((line) => `${line}\n`).join(''),
    });
  }

  // Too short, not the same, and an unknown account change nothing
  assert.equal(run(account.email, 'short', 'short').status, 1);
  assert.equal(run(account.email, 'new-password-1', 'new-password-2').status, 1);
  assert.equal(run(`nobody${emailEnding}`, 'new-password-1', 'new-password-1').status, 1);
  assert.equal((await getMe(oldCookie)).status, 200);

  const result = run(account.email, 'new-password-1', 'new-password-1');
  assert.equal(result.status, 0, result.stderr);
  // The password must never appear on the screen
  assert.ok(!result.stdout.includes('new-password-1'));

  assert.equal((await getMe(oldCookie)).status, 401);
  assert.equal((await post('login', { email: account.email, password: PASSWORD })).status, 401);
  assert.equal((await post('login', { email: account.email, password: 'new-password-1' })).status, 200);
});

test('one account is locked for a while after 10 wrong passwords', async () => {
  const account = newAccount('ivy');
  await post('register', account);

  // Use a different IP address every time, like a real attacker might
  function attempt(number, password) {
    return post('login', { email: account.email, password }).set('X-Forwarded-For', `203.0.113.${number}`);
  }

  for (let number = 1; number <= 10; number++) {
    assert.equal((await attempt(number, 'wrong-password')).status, 401);
  }

  const blocked = await attempt(11, PASSWORD);
  assert.equal(blocked.status, 429);
  assert.equal(blocked.body.error.code, 'TOO_MANY_ATTEMPTS');
});
