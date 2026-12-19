// Sends broken and hostile requests. The server must refuse them calmly:
// never with a 500, and never with private data in the log.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import express from 'express';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { prisma } from '../src/lib/prisma.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { createSession } from '../src/services/auth.service.js';

const app = createApp();
let user;
let cookie;

before(async () => {
  user = await prisma.user.create({
    data: { email: `test-${randomUUID()}@example.test`, name: 'Test', passwordHash: 'not-a-real-hash' },
  });
  cookie = `knowbase_session=${await createSession(user.id)}`;
});

after(async () => {
  await prisma.user.deleteMany({ where: { id: user.id } });
  await prisma.$disconnect();
});

function send(method, url) {
  return request(app)[method](url).set('Origin', env.frontendOrigin).set('Cookie', cookie);
}

test('broken requests are the mistake of the sender, not a server error', async (t) => {
  const log = t.mock.method(console, 'error', () => {});
  const multipart = 'multipart/form-data; boundary=b';
  const cutOff =
    '--b\r\nContent-Disposition: form-data; name="file"; filename="a.pdf"\r\nContent-Type: application/pdf\r\n\r\n%PDF-';

  const cases = {
    'too much JSON': [send('post', '/api/auth/login').send({ email: 'a'.repeat(200_000) }), 413],
    'broken address': [send('get', '/api/documents/%E0%A4%A'), 400],
    'unknown encoding': [
      send('post', '/api/auth/login').set('Content-Type', 'application/json').set('Content-Encoding', 'weird').send('{}'),
      415,
    ],
    'not JSON': [send('post', '/api/auth/login').set('Content-Type', 'application/json').send('{oops'), 400],
    'upload without boundary': [send('post', '/api/documents').set('Content-Type', 'multipart/form-data').send('x'), 400],
    'upload that was cut off': [send('post', '/api/documents').set('Content-Type', multipart).send(cutOff), 400],
    'object instead of text': [send('post', '/api/auth/login').send({ email: { contains: '@' }, password: { not: '' } }), 400],
  };
  for (const [name, [pending, status]] of Object.entries(cases)) {
    const response = await pending;
    assert.equal(response.status, status, name);
    assert.ok(response.body.error.code, name);
  }
  assert.equal(log.mock.callCount(), 0);
});

test('tricks with the JSON body cannot change the role', async () => {
  const response = await send('patch', '/api/users/me')
    .set('Content-Type', 'application/json')
    .send('{"__proto__":{"role":"ADMIN"},"constructor":{"role":"ADMIN"},"role":"ADMIN","name":"Test"}');

  assert.equal(response.status, 200);
  assert.equal((await prisma.user.findUnique({ where: { id: user.id } })).role, 'USER');
});

test('a database error never writes private data into the log', async (t) => {
  const log = t.mock.method(console, 'error', () => {});
  // A small app with a bug: Prisma's message for it contains the whole query
  const buggyApp = express();
  buggyApp.get('/', () => prisma.user.create({ data: { email: 'a@example.test', name: 5, passwordHash: 'SECRET-HASH' } }));
  buggyApp.use(errorHandler);

  const response = await request(buggyApp).get('/');
  assert.equal(response.status, 500);
  assert.ok(!response.text.includes('SECRET-HASH'));

  const logged = log.mock.calls.map((call) => call.arguments.join(' ')).join('\n');
  assert.match(logged, /PrismaClientValidationError/);
  assert.ok(!logged.includes('SECRET-HASH'));
});
