// Tests the way from an uploaded PDF to searchable chunks.
// A small fake Ollama is used, so we can make it fail exactly when we want.
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import http from 'node:http';
import { setTimeout as wait } from 'node:timers/promises';
import { deflateSync } from 'node:zlib';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import { makePdf } from './helpers/makePdf.js';

// What the fake Ollama does with the next requests
let answer;
// Every text it was asked to embed
let receivedTexts;

const fakeOllama = http.createServer(async (req, res) => {
  let body = '';
  for await (const part of req) {
    body += part;
  }
  const { input } = JSON.parse(body);
  receivedTexts.push(...input);
  await answer(input, res);
});

function sendEmbeddings(input, res, size = 768) {
  const embeddings = input.map((text) => new Array(size).fill(0).map((_, i) => (i === text.length % size ? 1 : 0)));
  res.end(JSON.stringify({ embeddings }));
}

// These settings must be there before the app is loaded
await new Promise((resolve) => fakeOllama.listen(0, resolve));
const storageFolder = mkdtempSync(path.join(os.tmpdir(), 'knowbase-test-'));
process.env.STORAGE_FOLDER = storageFolder;
process.env.OLLAMA_URL = `http://localhost:${fakeOllama.address().port}`;
process.env.MAX_PDF_SECONDS = '4';
process.env.CHUNK_SIZE = '200';
process.env.CHUNK_OVERLAP = '40';

const { createApp } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');
const { prisma } = await import('../src/lib/prisma.js');
const { createSession } = await import('../src/services/auth.service.js');
const { processNextDocument } = await import('../src/services/processing.service.js');

const app = createApp();
const createdUserIds = [];
let anna;
let ben;

async function createUser() {
  const user = await prisma.user.create({
    data: { email: `test-${randomUUID()}@example.test`, name: 'Test', passwordHash: 'not-a-real-hash' },
  });
  createdUserIds.push(user.id);
  return { id: user.id, cookie: `knowbase_session=${await createSession(user.id)}` };
}

before(async () => {
  // These tests work through the whole waiting list, so make sure
  // it can never be the list of the real database
  assert.ok(env.databaseUrl.endsWith('_test'));
  anna = await createUser();
  ben = await createUser();
});

beforeEach(() => {
  receivedTexts = [];
  answer = sendEmbeddings;
});

after(async () => {
  await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
  await prisma.$disconnect();
  fakeOllama.close();
  await rm(storageFolder, { recursive: true, force: true });
});

function send(user, method, url) {
  return request(app)[method](`/api/documents${url}`).set('Origin', env.frontendOrigin).set('Cookie', user.cookie);
}

async function upload(content) {
  const response = await send(anna, 'post', '').attach('file', content, {
    filename: 'test.pdf',
    contentType: 'application/pdf',
  });
  assert.equal(response.status, 202);
  return response.body.document.id;
}

async function getDocument(id) {
  return (await send(anna, 'get', `/${id}`)).body.document;
}

function getChunks(documentId) {
  return prisma.documentChunk.findMany({ where: { documentId }, orderBy: { chunkIndex: 'asc' } });
}

async function countPages(documentId) {
  return prisma.documentPage.count({ where: { documentId } });
}

// 40 different lines: enough text for several chunks on one page
const longPage = Array.from({ length: 40 }, (_, i) => `Line ${i} talks about topic ${i}.`);

test('a PDF becomes ready, and every chunk knows its page', async () => {
  const id = await upload(makePdf([['Paid leave is 24 days.', 'Ask your (line) manager.'], [], longPage]));

  // Nothing can be read before the work is done
  assert.equal((await send(anna, 'get', `/${id}/pages/1`)).status, 404);
  assert.equal(await processNextDocument(), true);

  const document = await getDocument(id);
  assert.equal(document.status, 'ready');
  assert.equal(document.pageCount, 3);
  assert.equal(document.errorMessage, null);

  const chunks = await getChunks(id);
  assert.equal(chunks[0].pageNumber, 1);
  assert.equal(chunks[0].content, 'Paid leave is 24 days.\nAsk your (line) manager.');
  assert.ok(chunks.length > 4);
  // All other text is on page 3, because page 2 is empty
  assert.ok(chunks.slice(1).every((chunk) => chunk.pageNumber === 3));
  assert.deepEqual(chunks.map((chunk) => chunk.chunkIndex), chunks.map((_, index) => index));
  assert.ok(chunks.at(-1).content.includes('Line 39'));

  // The model needs this prefix to work well
  assert.equal(receivedTexts.length, chunks.length);
  assert.ok(receivedTexts.every((text) => text.startsWith('search_document: ')));

  // The vectors really are in the database
  const [{ count }] = await prisma.$queryRaw`
    SELECT count(*)::int FROM "DocumentChunk"
    WHERE "documentId" = ${id}::uuid AND vector_dims("embedding") = 768`;
  assert.equal(count, chunks.length);
});

test('the owner can read single pages, other people cannot', async () => {
  const id = await upload(makePdf([['First page'], []]));
  await processNextDocument();

  const first = await send(anna, 'get', `/${id}/pages/1`);
  assert.deepEqual(first.body.page, { pageNumber: 1, text: 'First page' });
  assert.equal((await send(anna, 'get', `/${id}/pages/2`)).body.page.text, '');

  for (const pageNumber of ['3', '0', '-1', '1.5', 'abc']) {
    assert.equal((await send(anna, 'get', `/${id}/pages/${pageNumber}`)).status, 404, pageNumber);
  }
  assert.equal((await send(ben, 'get', `/${id}/pages/1`)).status, 404);
});

test('scanned, damaged and protected PDFs fail with a clear reason', async () => {
  const normal = makePdf([['Secret text']]).toString('latin1');
  const protectedPdf = normal.replace(
    '/Root 1 0 R',
    `/Root 1 0 R /ID [<00> <00>] /Encrypt << /Filter /Standard /V 1 /R 2 /P -4 /O <${'11'.repeat(32)}> /U <${'22'.repeat(32)}> >>`,
  );

  const cases = [
    [makePdf([[], []]), /No readable text/],
    [Buffer.from('%PDF-1.4 but the rest is nonsense'), /may be damaged/],
    [Buffer.from(protectedPdf, 'latin1'), /password/],
  ];
  for (const [content, expectedMessage] of cases) {
    const id = await upload(content);
    await processNextDocument();

    const document = await getDocument(id);
    assert.equal(document.status, 'failed');
    assert.match(document.errorMessage, expectedMessage);
    assert.equal(await countPages(id), 0);
    assert.equal((await getChunks(id)).length, 0);
  }
  assert.equal(receivedTexts.length, 0);
});

test('PDFs can be read no matter with which options Node was started', () => {
  // --input-type is an option that threads refuse. The variable is what
  // --watch (npm run dev) sets: Node then sends extra messages from threads.
  const code = `
    import { extractPages } from './src/services/pdf.service.js';
    import { makePdf } from './tests/helpers/makePdf.js';
    console.log(JSON.stringify(await extractPages(makePdf([['Hello'], ['World']]))));`;
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', code], {
    encoding: 'utf8',
    env: { ...process.env, WATCH_REPORT_DEPENDENCIES: '1' },
  });

  assert.equal(result.stdout.trim(), '["Hello","World"]', result.stderr);
});

test('a PDF bomb is stopped, and the server keeps answering meanwhile', async () => {
  // 60 MB of text commands that fit into a file of about 150 KB
  const commands = deflateSync(`BT /F1 12 Tf 72 700 Td\n${'(abcdefgh) Tj T*\n'.repeat(3_500_000)}ET`, { level: 9 });
  const [start, end] = makePdf([['PLACEHOLDER']]).toString('latin1').split(/<< \/Length \d+ >>\nstream\n[^]*?\nendstream/);
  const bomb = Buffer.concat([
    Buffer.from(`${start}<< /Length ${commands.length} /Filter /FlateDecode >>\nstream\n`, 'latin1'),
    commands,
    Buffer.from(`\nendstream${end}`, 'latin1'),
  ]);
  assert.ok(bomb.length < 1024 * 1024);

  const id = await upload(bomb);
  const work = processNextDocument();

  // While the PDF is being read, other requests get their answer quickly
  let slowest = 0;
  let isDone = false;
  work.then(() => (isDone = true));
  while (!isDone) {
    const startTime = performance.now();
    assert.equal((await send(anna, 'get', `/${id}`)).status, 200);
    slowest = Math.max(slowest, performance.now() - startTime);
    await wait(50);
  }
  assert.ok(slowest < 1000, `the slowest answer took ${slowest} ms`);

  const document = await getDocument(id);
  assert.equal(document.status, 'failed');
  assert.match(document.errorMessage, /too complex/);

  // The next document works normally
  const next = await upload(makePdf([['Still alive']]));
  await processNextDocument();
  assert.equal((await getDocument(next)).status, 'ready');
});

test('when Ollama stops halfway, nothing half-finished stays, and retry works', async () => {
  // 3 pages give more than 16 chunks, so they are sent in several batches
  const id = await upload(makePdf([longPage, longPage, longPage]));
  let requestCount = 0;
  answer = (input, res) => {
    requestCount += 1;
    if (requestCount === 2) {
      res.destroy();
    } else {
      sendEmbeddings(input, res);
    }
  };
  await processNextDocument();

  const failed = await getDocument(id);
  assert.equal(failed.status, 'failed');
  assert.match(failed.errorMessage, /Ollama/);
  assert.equal(requestCount, 2);
  assert.equal((await getChunks(id)).length, 0);

  // Someone else can't retry it
  assert.equal((await send(ben, 'post', `/${id}/retry`)).status, 404);

  // A double click starts the work only once
  const [first, second] = await Promise.all([
    send(anna, 'post', `/${id}/retry`),
    send(anna, 'post', `/${id}/retry`),
  ]);
  assert.deepEqual([first.status, second.status].sort(), [202, 409]);

  await processNextDocument();
  assert.equal((await getDocument(id)).status, 'ready');
  const chunks = await getChunks(id);
  assert.ok(chunks.length > 16);
  assert.equal(new Set(chunks.map((chunk) => chunk.chunkIndex)).size, chunks.length);

  // A ready document can't be retried
  assert.equal((await send(anna, 'post', `/${id}/retry`)).status, 409);
});

test('a missing model and wrong vectors are reported', async () => {
  const missingModel = await upload(makePdf([['Some text']]));
  answer = (input, res) => {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: 'model not found' }));
  };
  await processNextDocument();
  assert.match((await getDocument(missingModel)).errorMessage, /ollama pull nomic-embed-text/);

  const wrongSize = await upload(makePdf([['Some text']]));
  answer = (input, res) => sendEmbeddings(input, res, 100);
  await processNextDocument();
  assert.equal((await getDocument(wrongSize)).status, 'failed');
});

test('a document that was interrupted starts again without duplicates', async () => {
  const id = await upload(makePdf([longPage]));
  await processNextDocument();
  const chunkCount = (await getChunks(id)).length;

  // As if the server had stopped just before the last step
  await prisma.document.update({ where: { id }, data: { status: 'processing' } });
  await processNextDocument();
  assert.equal((await getDocument(id)).status, 'ready');
  assert.equal((await getChunks(id)).length, chunkCount);
  assert.equal(await countPages(id), 1);

  // After too many interruptions it stops trying
  await prisma.document.update({ where: { id }, data: { status: 'processing', processingAttempts: 3 } });
  await processNextDocument();
  assert.equal((await getDocument(id)).status, 'failed');
});

test('a document deleted during processing stays deleted', async () => {
  const id = await upload(makePdf([longPage]));
  answer = async (input, res) => {
    assert.equal((await send(anna, 'delete', `/${id}`)).status, 204);
    sendEmbeddings(input, res);
  };
  await processNextDocument();

  assert.equal((await send(anna, 'get', `/${id}`)).status, 404);
  assert.equal((await getChunks(id)).length, 0);
  assert.equal(await processNextDocument(), false);
});
