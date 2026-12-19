// Tests that only an admin gets into the admin area, that the numbers are
// right, and that not even an admin sees anyone's content.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import http from 'node:http';
import request from 'supertest';

// Plays Ollama (one of the two models is missing) and Gemini
let geminiStatus = 200;
const fakeAi = http.createServer((req, res) => {
  if (req.url === '/api/tags') {
    res.end(JSON.stringify({ models: [{ name: 'nomic-embed-text:latest' }] }));
  } else {
    res.statusCode = geminiStatus;
    res.end('{}');
  }
});
await new Promise((resolve) => fakeAi.listen(0, resolve));
const fakeUrl = `http://localhost:${fakeAi.address().port}`;
process.env.OLLAMA_URL = fakeUrl;
process.env.GEMINI_URL = fakeUrl;
process.env.GEMINI_API_KEY = 'fake-key';

const { createApp } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');
const { prisma } = await import('../src/lib/prisma.js');
const { createSession } = await import('../src/services/auth.service.js');

const app = createApp();
const emailEnding = `-${randomUUID()}@example.test`;
const adminUrls = ['/api/admin/status', '/api/admin/overview', '/api/admin/accounts'];
let admin;
let user;

async function createUser(name, role) {
  const created = await prisma.user.create({
    data: { name, email: `${name}${emailEnding}`, passwordHash: 'not-a-real-hash', role },
  });
  return { ...created, cookie: `knowbase_session=${await createSession(created.id)}` };
}

function get(url, account) {
  return request(app).get(url).set('Cookie', account.cookie);
}

before(async () => {
  admin = await createUser('admin', 'ADMIN');
  user = await createUser('user', 'USER');
});

after(async () => {
  await prisma.user.deleteMany({ where: { email: { endsWith: emailEnding } } });
  await prisma.$disconnect();
  fakeAi.close();
});

test('only an admin gets in', async () => {
  for (const url of adminUrls) {
    assert.equal((await request(app).get(url)).status, 401, url);

    const refused = await get(url, user);
    assert.equal(refused.status, 403, url);
    assert.deepEqual(Object.keys(refused.body), ['error']);

    assert.equal((await get(url, admin)).status, 200, url);
  }
});

test('nobody can make themselves an admin when registering', async () => {
  const email = `sneaky${emailEnding}`;
  const response = await request(app)
    .post('/api/auth/register')
    .set('Origin', env.frontendOrigin)
    .send({ name: 'Sneaky', email, password: 'long-enough', confirmPassword: 'long-enough', role: 'ADMIN' });

  assert.equal(response.status, 201);
  assert.equal(response.body.user.role, 'USER');
  assert.equal((await prisma.user.findUnique({ where: { email } })).role, 'USER');
});

test('the numbers are right, and no content is shown', async () => {
  const before = (await get('/api/admin/overview', admin)).body;

  const secrets = { document: 'SECRET-DOCUMENT', title: 'SECRET-TITLE', question: 'SECRET-QUESTION', answer: 'SECRET-ANSWER' };
  const base = { userId: user.id, name: secrets.document, originalFilename: `${secrets.document}.pdf`, sizeBytes: 1000 };
  await prisma.document.create({ data: { ...base, storageKey: randomUUID(), status: 'ready' } });
  await prisma.document.create({
    data: { ...base, storageKey: randomUUID(), status: 'failed', errorMessage: 'No readable text was found.' },
  });
  await prisma.conversation.create({
    data: {
      userId: user.id,
      title: secrets.title,
      scopeType: 'ALL',
      messages: {
        create: [
          { role: 'USER', content: secrets.question },
          { role: 'ASSISTANT', content: secrets.answer, provider: 'gemini', sources: { create: { label: 'S1', rank: 1, similarity: 0.9 } } },
          { role: 'USER', content: secrets.question },
          // Nothing was found, so no AI was asked
          { role: 'ASSISTANT', content: secrets.answer },
        ],
      },
    },
  });

  const overview = await get('/api/admin/overview', admin);
  const now = overview.body;
  assert.equal(now.documents.total - before.documents.total, 2);
  assert.equal(now.documents.ready - before.documents.ready, 1);
  assert.equal(now.documents.failed - before.documents.failed, 1);
  assert.equal(now.documents.storageBytes - before.documents.storageBytes, 2000);
  assert.equal(now.chats.questions - before.chats.questions, 2);
  assert.equal(now.answers.gemini - before.answers.gemini, 1);
  assert.equal(now.answers.withoutSource - before.answers.withoutSource, 1);
  assert.ok(now.failures.some((failure) => failure.reason === 'No readable text was found.'));

  const accounts = await get('/api/admin/accounts', admin);
  const row = accounts.body.accounts.find((account) => account.id === user.id);
  assert.equal(row.documentCount, 2);
  assert.equal(row.storageBytes, 2000);
  assert.equal(row.questionCount, 2);

  for (const response of [overview, accounts]) {
    assert.ok(!response.text.includes('SECRET'));
    assert.ok(!response.text.includes('passwordHash'));
    assert.ok(!response.text.includes('not-a-real-hash'));
  }
});

test('the admin sees who logged in, and who is still logged in', async () => {
  const email = `visitor${emailEnding}`;
  const post = (path, body, cookie = '') =>
    request(app).post(`/api/auth/${path}`).set('Origin', env.frontendOrigin).set('Cookie', cookie).send(body);
  const findVisitor = async () => (await get('/api/admin/accounts', admin)).body.accounts.find((a) => a.email === email);

  const start = Date.now();
  await post('register', { name: 'Visitor', email, password: 'long-enough', confirmPassword: 'long-enough' });
  const login = await post('login', { email, password: 'long-enough' });
  const loggedIn = await findVisitor();
  assert.equal(loggedIn.isLoggedIn, true);
  assert.ok(new Date(loggedIn.lastLoginAt).getTime() >= start - 1000);
  assert.ok(new Date(loggedIn.lastLoginAt).getTime() <= Date.now() + 1000);
  // The last one who logged in is at the top
  assert.equal((await get('/api/admin/accounts', admin)).body.accounts[0].email, email);

  // A wrong password is not a login
  await post('login', { email, password: 'wrong-password' });
  assert.equal((await findVisitor()).lastLoginAt, loggedIn.lastLoginAt);

  // The session from registering is still open, so logging out once is not enough
  await post('logout', undefined, login.headers['set-cookie'][0].split(';')[0]);
  assert.equal((await findVisitor()).isLoggedIn, true);
  // An expired session doesn't count
  await prisma.session.updateMany({ where: { userId: loggedIn.id }, data: { expiresAt: new Date(Date.now() - 1000) } });
  const loggedOut = await findVisitor();
  assert.equal(loggedOut.isLoggedIn, false);
  // ...but we still know when it was
  assert.equal(loggedOut.lastLoginAt, loggedIn.lastLoginAt);
});

test('an admin cannot open the documents or chats of other people', async () => {
  const document = await prisma.document.findFirst({ where: { userId: user.id } });
  const conversation = await prisma.conversation.findFirst({ where: { userId: user.id } });

  assert.equal((await get(`/api/documents/${document.id}`, admin)).status, 404);
  assert.equal((await get(`/api/conversations/${conversation.id}`, admin)).status, 404);
});

test('the status shows what is wrong, without the API key', async () => {
  const good = await get('/api/admin/status', admin);
  assert.equal(good.body.database, 'ok');
  assert.equal(good.body.ollama, 'ok');
  assert.deepEqual(good.body.missingModels, [env.chatModel]);
  assert.equal(good.body.gemini, 'ok');
  assert.ok(!good.text.includes('fake-key'));

  geminiStatus = 403;
  assert.equal((await get('/api/admin/status', admin)).body.gemini, 'failing');
});

test('the make-admin command gives and takes the role, effective immediately', async () => {
  function run(...args) {
    return spawnSync(process.execPath, ['scripts/makeAdmin.js', ...args], { encoding: 'utf8' });
  }

  assert.equal(run(user.email.toUpperCase()).status, 0);
  assert.equal((await get('/api/admin/overview', user)).status, 200);

  assert.equal(run(user.email, '--remove').status, 0);
  assert.equal((await get('/api/admin/overview', user)).status, 403);

  assert.equal(run('nobody@example.test').status, 1);
  assert.equal(run().status, 1);
});
