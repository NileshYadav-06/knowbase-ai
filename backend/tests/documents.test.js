// Tests uploading, listing, renaming and deleting documents,
// and above all that users can't reach each other's documents.
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdtempSync, readdirSync } from 'node:fs';
import { mkdir, rm, rmdir } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';

// Use a separate folder and a small limit. This must happen before the app is
// loaded, because the settings are read only once.
const storageFolder = mkdtempSync(path.join(os.tmpdir(), 'knowbase-test-'));
process.env.STORAGE_FOLDER = storageFolder;
process.env.MAX_UPLOAD_MB = '1';

const { createApp } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');
const { prisma } = await import('../src/lib/prisma.js');
const { createSession } = await import('../src/services/auth.service.js');

const app = createApp();
const PDF = Buffer.from('%PDF-1.4\nA tiny file that starts like a real PDF');
const createdUserIds = [];
let anna;
let ben;

// Creates a user who is already logged in
async function createUser() {
  const user = await prisma.user.create({
    data: { email: `test-${randomUUID()}@example.test`, name: 'Test', passwordHash: 'not-a-real-hash' },
  });
  createdUserIds.push(user.id);
  const token = await createSession(user.id);
  return { id: user.id, cookie: `knowbase_session=${token}` };
}

before(async () => {
  anna = await createUser();
  ben = await createUser();
});

after(async () => {
  await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
  await prisma.$disconnect();
  await rm(storageFolder, { recursive: true, force: true });
});

// Sends any request the way our own frontend would
function send(user, method, url) {
  return request(app)[method](`/api/documents${url}`).set('Origin', env.frontendOrigin).set('Cookie', user.cookie);
}

function upload(user, content = PDF, filename = 'handbook.pdf', contentType = 'application/pdf') {
  return send(user, 'post', '').attach('file', content, { filename, contentType });
}

// Full path of a document's file on disk
async function filePathOf(documentId) {
  const { storageKey } = await prisma.document.findUnique({ where: { id: documentId } });
  return path.join(storageFolder, 'uploads', storageKey);
}

function waitingTempFiles() {
  return readdirSync(path.join(storageFolder, 'temp')).length;
}

test('a valid PDF is saved privately and gets a document record', async () => {
  const response = await upload(anna, PDF, 'Résumé 2026.pdf');

  assert.equal(response.status, 202);
  const { document } = response.body;
  assert.equal(document.name, 'Résumé 2026');
  assert.equal(document.originalFilename, 'Résumé 2026.pdf');
  assert.equal(document.sizeBytes, PDF.length);
  assert.equal(document.status, 'processing');
  // Internal details stay on the server
  assert.equal(document.storageKey, undefined);
  assert.equal(document.userId, undefined);

  // On disk: in the user's folder, with a random name
  const filePath = await filePathOf(document.id);
  assert.ok(existsSync(filePath));
  assert.ok(filePath.includes(anna.id));
  assert.ok(!filePath.includes('2026'));
  assert.equal(waitingTempFiles(), 0);
});

test('a file name can never choose where the file is saved', async () => {
  const response = await upload(anna, PDF, '../../../outside.pdf');

  assert.equal(response.status, 202);
  const filePath = await filePathOf(response.body.document.id);
  assert.ok(filePath.startsWith(path.join(storageFolder, 'uploads', anna.id)));
});

test('wrong, fake, empty and oversized files are rejected and leave nothing behind', async () => {
  const user = await createUser();
  const tooBig = Buffer.concat([PDF, Buffer.alloc(1024 * 1024)]);

  const cases = [
    [await upload(user, Buffer.from('hello'), 'notes.txt', 'text/plain'), 415, 'NOT_A_PDF'],
    // A text file that only pretends to be a PDF
    [await upload(user, Buffer.from('hello, I am not a PDF'), 'fake.pdf'), 415, 'NOT_A_PDF'],
    [await upload(user, Buffer.alloc(0), 'empty.pdf'), 400, 'FILE_EMPTY'],
    [await upload(user, tooBig, 'big.pdf'), 413, 'FILE_TOO_LARGE'],
    [await send(user, 'post', ''), 400, 'FILE_MISSING'],
    [await upload(user).attach('file', PDF, 'second.pdf'), 400, 'INVALID_UPLOAD'],
  ];
  for (const [response, status, code] of cases) {
    assert.equal(response.status, status, code);
    assert.equal(response.body.error.code, code);
  }

  assert.equal(await prisma.document.count({ where: { userId: user.id } }), 0);
  assert.ok(!existsSync(path.join(storageFolder, 'uploads', user.id)));
  assert.equal(waitingTempFiles(), 0);
});

test('a user cannot see, open, rename or delete the document of someone else', async () => {
  const { document } = (await upload(anna)).body;
  const url = `/${document.id}`;

  const attempts = [
    await send(ben, 'get', url),
    await send(ben, 'get', `${url}/file`),
    await send(ben, 'patch', url).send({ name: 'Taken over' }),
    await send(ben, 'delete', url),
  ];
  // Exactly the same answer as for a document that does not exist
  const unknown = await send(ben, 'get', `/${randomUUID()}`);
  for (const response of attempts) {
    assert.equal(response.status, 404);
    assert.deepEqual(response.body, unknown.body);
  }

  const bensList = await send(ben, 'get', '');
  assert.equal(bensList.body.total, 0);

  // Anna's document did not change
  const stillThere = await send(anna, 'get', url);
  assert.equal(stillThere.body.document.name, 'handbook');
  assert.ok(existsSync(await filePathOf(document.id)));
});

test('every document route needs a login', async () => {
  const url = `/api/documents/${randomUUID()}`;
  const withOrigin = (req) => req.set('Origin', env.frontendOrigin);

  const responses = await Promise.all([
    request(app).get('/api/documents'),
    request(app).get(url),
    request(app).get(`${url}/file`),
    withOrigin(request(app).post('/api/documents')),
    withOrigin(request(app).patch(url)).send({ name: 'x' }),
    withOrigin(request(app).delete(url)),
  ]);
  for (const response of responses) {
    assert.equal(response.status, 401);
  }
});

test('the owner can open the original PDF', async () => {
  const { document } = (await upload(anna, PDF, "Anna's plan (1).pdf")).body;
  const response = await send(anna, 'get', `/${document.id}/file`);

  assert.equal(response.status, 200);
  assert.equal(response.headers['content-type'], 'application/pdf');
  assert.equal(response.headers['cache-control'], 'no-store');
  assert.equal(response.headers['content-disposition'], "inline; filename*=UTF-8''Anna%27s%20plan%20%281%29.pdf");
  assert.deepEqual(response.body, PDF);
});

test('renaming works and checks the new name', async () => {
  const { document } = (await upload(anna)).body;

  const renamed = await send(anna, 'patch', `/${document.id}`).send({ name: '  Team handbook ', status: 'ready' });
  assert.equal(renamed.status, 200);
  assert.equal(renamed.body.document.name, 'Team handbook');
  // Only the name can be changed this way
  assert.equal(renamed.body.document.status, 'processing');

  const empty = await send(anna, 'patch', `/${document.id}`).send({ name: '   ' });
  assert.equal(empty.status, 400);
  assert.ok(empty.body.error.fields.name);
});

test('search, status filter, sorting and pages work', async () => {
  const user = await createUser();
  const names = ['Zebra report', 'apple notes', 'Éclair recipe', '100% cotton', '100 tips'];
  // 18 extra documents, so there is more than one page (20 per page)
  for (let number = 1; number <= 18; number++) {
    names.push(`Filler ${number}`);
  }
  for (const [index, name] of names.entries()) {
    await prisma.document.create({
      data: {
        userId: user.id,
        name,
        originalFilename: `${name}.pdf`,
        storageKey: randomUUID(),
        sizeBytes: 10,
        status: name === 'apple notes' ? 'failed' : 'ready',
        createdAt: new Date(2026, 0, index + 1),
      },
    });
  }
  async function list(query) {
    const { body } = await send(user, 'get', query);
    return body.documents.map((document) => document.name);
  }

  assert.deepEqual(await list('?search=REPORT'), ['Zebra report']);
  // The % is a normal character, not a wildcard
  assert.deepEqual(await list('?search=100%25'), ['100% cotton']);
  assert.deepEqual(await list('?status=failed'), ['apple notes']);
  assert.equal((await list('?sort=oldest'))[0], 'Zebra report');
  assert.equal((await list('?sort=newest'))[0], 'Filler 18');

  const byName = [...(await list('?sort=name')), ...(await list('?sort=name&page=2'))];
  assert.equal(byName.length, 23);
  assert.equal(new Set(byName).size, 23);
  const checked = byName.filter((name) => !name.startsWith('Filler'));
  assert.deepEqual(checked, ['100 tips', '100% cotton', 'apple notes', 'Éclair recipe', 'Zebra report']);

  // A page that is too high shows the last page
  const last = await send(user, 'get', '?page=99');
  assert.equal(last.body.page, 2);
  assert.equal(last.body.documents.length, 3);

  for (const bad of ['?status=secret', '?sort=size', '?page=0', '?search=%00', '?status=ready&status=failed']) {
    assert.equal((await send(user, 'get', bad)).status, 400, bad);
  }
});

test('deleting removes the file and the record', async () => {
  const { document } = (await upload(anna)).body;
  const filePath = await filePathOf(document.id);

  const response = await send(anna, 'delete', `/${document.id}`);
  assert.equal(response.status, 204);
  assert.ok(!existsSync(filePath));
  assert.equal((await send(anna, 'get', `/${document.id}`)).status, 404);
  assert.equal((await send(anna, 'delete', `/${document.id}`)).status, 404);
});

test('if the file cannot be deleted, the document stays and can be deleted later', async () => {
  const { document } = (await upload(anna)).body;
  const filePath = await filePathOf(document.id);

  // A folder with the same name can't be deleted like a file, so this causes a real error
  await rm(filePath);
  await mkdir(filePath);

  const failed = await send(anna, 'delete', `/${document.id}`);
  assert.equal(failed.status, 500);
  assert.equal(failed.body.error.code, 'DELETE_FAILED');
  assert.ok(!JSON.stringify(failed.body).includes(storageFolder));

  const saved = (await send(anna, 'get', `/${document.id}`)).body.document;
  assert.equal(saved.status, 'processing');
  assert.ok(saved.errorMessage);

  await rmdir(filePath);
  assert.equal((await send(anna, 'delete', `/${document.id}`)).status, 204);
});

test('an id in the wrong format is simply not found', async () => {
  assert.equal((await send(anna, 'get', '/not-an-id')).status, 404);
  assert.equal((await send(anna, 'get', '/..%2F..%2Fsecret/file')).status, 404);
});
