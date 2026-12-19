// Tests the dashboard, the settings, changing the password and deleting an account.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdtempSync } from 'node:fs';
import { mkdir, rm, rmdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';

// These settings must be there before the app is loaded
const storageFolder = mkdtempSync(path.join(os.tmpdir(), 'knowbase-test-'));
process.env.STORAGE_FOLDER = storageFolder;
process.env.GEMINI_API_KEY = 'fake-key';

const { createApp } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');
const { prisma } = await import('../src/lib/prisma.js');

const app = createApp();
const PASSWORD = 'correct-horse-9';
const PDF = Buffer.from('%PDF-1.4\nA tiny file that starts like a real PDF');
const emailEnding = `-${randomUUID()}@example.test`;

after(async () => {
  await prisma.user.deleteMany({ where: { email: { endsWith: emailEnding } } });
  await prisma.$disconnect();
  await rm(storageFolder, { recursive: true, force: true });
});

function send(user, method, url, body) {
  return request(app)[method](`/api${url}`).set('Origin', env.frontendOrigin).set('Cookie', user.cookie).send(body);
}

function cookieFrom(response) {
  return response.headers['set-cookie'][0].split(';')[0];
}

async function register(name) {
  const email = `${name}${emailEnding}`;
  const response = await send({ cookie: '' }, 'post', '/auth/register', {
    name,
    email,
    password: PASSWORD,
    confirmPassword: PASSWORD,
  });
  return { id: response.body.user.id, email, cookie: cookieFrom(response) };
}

async function upload(user) {
  const response = await request(app)
    .post('/api/documents')
    .set('Origin', env.frontendOrigin)
    .set('Cookie', user.cookie)
    .attach('file', PDF, { filename: 'notes.pdf', contentType: 'application/pdf' });
  const { storageKey } = await prisma.document.findUnique({ where: { id: response.body.document.id } });
  return { id: response.body.document.id, filePath: path.join(storageFolder, 'uploads', storageKey) };
}

test('the dashboard shows real numbers of only this user', async () => {
  const anna = await register('anna');
  const ben = await register('ben');

  const empty = (await send(anna, 'get', '/dashboard')).body;
  assert.deepEqual(empty.documents, { total: 0, ready: 0, processing: 0, failed: 0, storageBytes: 0 });
  assert.equal(empty.conversationCount, 0);

  await upload(anna);
  const second = await upload(anna);
  await prisma.document.update({ where: { id: second.id }, data: { status: 'ready', name: 'Newest' } });
  await prisma.conversation.create({ data: { userId: anna.id, title: 'My chat', scopeType: 'ALL' } });
  await upload(ben);

  const { body } = await send(anna, 'get', '/dashboard');
  assert.deepEqual(body.documents, {
    total: 2,
    ready: 1,
    processing: 1,
    failed: 0,
    storageBytes: PDF.length * 2,
  });
  assert.equal(body.conversationCount, 1);
  assert.equal(body.recentDocuments.length, 2);
  assert.equal(body.recentDocuments[0].name, 'Newest');
  assert.equal(body.recentConversations[0].title, 'My chat');
});

test('name and AI choice can be changed, but nothing else', async () => {
  const user = await register('cara');

  const renamed = await send(user, 'patch', '/users/me', {
    name: '  Cara Miller ',
    role: 'ADMIN',
    email: 'other@example.test',
    passwordHash: 'x',
  });
  assert.equal(renamed.status, 200);
  assert.equal(renamed.body.user.name, 'Cara Miller');
  assert.equal(renamed.body.user.role, 'USER');
  assert.equal(renamed.body.user.email, user.email);
  assert.equal(renamed.body.user.passwordHash, undefined);

  assert.equal((await send(user, 'get', '/settings/ai')).body.provider, 'gemini');
  await send(user, 'patch', '/users/me', { cloudAiEnabled: false });
  assert.equal((await send(user, 'get', '/settings/ai')).body.provider, 'ollama');
  // Changing one thing does not touch the other
  assert.equal((await send(user, 'get', '/auth/me')).body.user.name, 'Cara Miller');

  assert.equal((await send(user, 'patch', '/users/me', { name: ' ' })).status, 400);
  assert.equal((await send(user, 'patch', '/users/me', { cloudAiEnabled: 'no' })).status, 400);
});

test('changing the password needs the old one and logs out other browsers', async () => {
  const user = await register('dan');
  const login = (password) => send({ cookie: '' }, 'post', '/auth/login', { email: user.email, password });
  const otherBrowser = { cookie: cookieFrom(await login(PASSWORD)) };
  const change = (body) => send(user, 'post', '/users/me/password', body);

  const wrong = await change({ currentPassword: 'wrong', newPassword: 'brand-new-1', confirmPassword: 'brand-new-1' });
  assert.equal(wrong.status, 400);
  assert.ok(wrong.body.error.fields.currentPassword);

  const different = await change({ currentPassword: PASSWORD, newPassword: 'brand-new-1', confirmPassword: 'other' });
  assert.ok(different.body.error.fields.confirmPassword);
  const short = await change({ currentPassword: PASSWORD, newPassword: 'short', confirmPassword: 'short' });
  assert.ok(short.body.error.fields.newPassword);
  assert.equal((await login(PASSWORD)).status, 200);

  const done = await change({ currentPassword: PASSWORD, newPassword: 'brand-new-1', confirmPassword: 'brand-new-1' });
  assert.equal(done.status, 204);

  assert.equal((await send(user, 'get', '/auth/me')).status, 200);
  assert.equal((await send(otherBrowser, 'get', '/auth/me')).status, 401);
  assert.equal((await login(PASSWORD)).status, 401);
  assert.equal((await login('brand-new-1')).status, 200);
});

test('the current password cannot be guessed endlessly', async () => {
  const user = await register('eva');
  for (let i = 0; i < 10; i++) {
    assert.equal((await send(user, 'delete', '/users/me', { currentPassword: 'wrong' })).status, 400);
  }
  // Also not through the other form
  const body = { currentPassword: PASSWORD, newPassword: 'brand-new-1', confirmPassword: 'brand-new-1' };
  assert.equal((await send(user, 'post', '/users/me/password', body)).status, 429);
});

test('deleting an account removes everything, and nothing of other people', async () => {
  const user = await register('finn');
  const other = await register('gina');
  const file = await upload(user);
  const otherFile = await upload(other);
  await prisma.conversation.create({
    data: { userId: user.id, title: 'x', scopeType: 'ALL', messages: { create: { role: 'USER', content: 'x' } } },
  });

  assert.equal((await send(user, 'delete', '/users/me', {})).status, 400);
  assert.equal((await send(user, 'delete', '/users/me', { currentPassword: 'wrong' })).status, 400);
  assert.ok(existsSync(file.filePath));

  const response = await send(user, 'delete', '/users/me', { currentPassword: PASSWORD });
  assert.equal(response.status, 204);

  assert.ok(!existsSync(file.filePath));
  assert.ok(!existsSync(path.dirname(file.filePath)));
  for (const table of ['document', 'conversation', 'session']) {
    assert.equal(await prisma[table].count({ where: { userId: user.id } }), 0, table);
  }
  assert.equal((await send(user, 'get', '/auth/me')).status, 401);
  const login = await send({ cookie: '' }, 'post', '/auth/login', { email: user.email, password: PASSWORD });
  assert.equal(login.status, 401);

  assert.ok(existsSync(otherFile.filePath));
  assert.equal((await send(other, 'get', '/dashboard')).body.documents.total, 1);
});

test('if a file cannot be deleted, the account stays and it can be tried again', async () => {
  const user = await register('hugo');
  await upload(user);
  const stuck = await upload(user);
  // A folder can't be deleted like a file, so this causes a real error
  await rm(stuck.filePath);
  await mkdir(stuck.filePath);

  const failed = await send(user, 'delete', '/users/me', { currentPassword: PASSWORD });
  assert.equal(failed.status, 500);
  assert.equal(failed.body.error.code, 'ACCOUNT_NOT_DELETED');
  assert.match(failed.body.error.message, /^1 of your 2 documents/);
  // Still logged in, with only the stuck document left
  assert.equal((await send(user, 'get', '/dashboard')).body.documents.total, 1);

  await rmdir(stuck.filePath);
  assert.equal((await send(user, 'delete', '/users/me', { currentPassword: PASSWORD })).status, 204);
  assert.equal(await prisma.user.count({ where: { id: user.id } }), 0);
});

test('all of this needs a login', async () => {
  const visitor = { cookie: '' };
  const responses = [
    await send(visitor, 'get', '/dashboard'),
    await send(visitor, 'patch', '/users/me', { name: 'x' }),
    await send(visitor, 'post', '/users/me/password', {}),
    await send(visitor, 'delete', '/users/me', {}),
    await send(visitor, 'get', '/settings/ai/status'),
  ];
  for (const response of responses) {
    assert.equal(response.status, 401);
  }
});
