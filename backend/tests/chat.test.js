// Tests the way from a question to an answer with sources.
// One small fake server plays both AIs, so we decide what they answer.
import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import http from 'node:http';
import request from 'supertest';

// What the fake AIs reply. Each test can change this.
let geminiReply;
let ollamaReply;
// What they were asked
let geminiRequests;
let ollamaRequests;

function readJson(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (part) => (body += part));
    req.on('end', () => resolve(JSON.parse(body)));
  });
}

// A vector that depends only on the topic, so we know what is similar to what
const topics = ['leave', 'laptop', 'moon'];
function fakeEmbedding(text) {
  const topic = topics.findIndex((word) => text.toLowerCase().includes(word));
  const vector = new Array(768).fill(0);
  vector[topic === -1 ? 700 : topic] = 1;
  return vector;
}

const fakeAi = http.createServer(async (req, res) => {
  const body = await readJson(req);
  if (req.url === '/api/embed') {
    res.end(JSON.stringify({ embeddings: body.input.map(fakeEmbedding) }));
  } else if (req.url === '/api/chat') {
    ollamaRequests.push(body);
    await ollamaReply(res, body);
  } else {
    geminiRequests.push({ url: req.url, key: req.headers['x-goog-api-key'], body });
    await geminiReply(res, body);
  }
});
await new Promise((resolve) => fakeAi.listen(0, resolve));

// These settings must be there before the app is loaded
const fakeUrl = `http://localhost:${fakeAi.address().port}`;
process.env.OLLAMA_URL = fakeUrl;
process.env.GEMINI_URL = fakeUrl;
process.env.GEMINI_API_KEY = 'fake-key';

const { createApp } = await import('../src/app.js');
const { env } = await import('../src/config/env.js');
const { prisma } = await import('../src/lib/prisma.js');
const { createSession } = await import('../src/services/auth.service.js');

const app = createApp();
const createdUserIds = [];
let anna;
let ben;
let handbook;
let equipment;

function geminiSays(text) {
  return (res) => res.end(JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] }));
}

// The local AI answers by filling in a form
function ollamaSays(form) {
  return (res) => res.end(JSON.stringify({ message: { content: JSON.stringify(form) } }));
}

function failsWith(status, error = {}) {
  return (res) => {
    res.statusCode = status;
    res.end(JSON.stringify({ error }));
  };
}

async function createUser(data = {}) {
  const user = await prisma.user.create({
    data: { email: `test-${randomUUID()}@example.test`, name: 'Test', passwordHash: 'not-a-real-hash', ...data },
  });
  createdUserIds.push(user.id);
  return { id: user.id, cookie: `knowbase_session=${await createSession(user.id)}` };
}

// chunks: [{ page, text }]
async function createDocument(user, name, chunks, status = 'ready') {
  const document = await prisma.document.create({
    data: {
      userId: user.id,
      name,
      originalFilename: `${name}.pdf`,
      storageKey: randomUUID(),
      sizeBytes: 10,
      pageCount: 20,
      status,
    },
  });
  for (const [index, { page, text }] of chunks.entries()) {
    const vector = JSON.stringify(fakeEmbedding(text));
    await prisma.$executeRaw`
      INSERT INTO "DocumentChunk" ("documentId", "chunkIndex", "pageNumber", "content", "embedding")
      VALUES (${document.id}::uuid, ${index}, ${page}, ${text}, ${vector}::vector)`;
  }
  return document;
}

before(async () => {
  anna = await createUser();
  ben = await createUser();
  handbook = await createDocument(anna, 'Handbook', [
    { page: 12, text: 'Office plants are watered on Mondays.' },
    { page: 13, text: 'Paid leave. Employees receive 24 days of leave each year. Ask your manager first.' },
  ]);
  equipment = await createDocument(anna, 'Equipment', [{ page: 3, text: 'Every laptop is replaced after four years.' }]);
});

beforeEach(() => {
  geminiRequests = [];
  ollamaRequests = [];
  geminiReply = geminiSays('You get 24 days of leave. [S1]');
  ollamaReply = ollamaSays({ answer: 'Local: 24 days of leave.', sources: ['S1', 'S1'] });
});

after(async () => {
  await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
  await prisma.$disconnect();
  fakeAi.close();
});

function send(user, method, url, body) {
  return request(app)
    [method](`/api/conversations${url}`)
    .set('Origin', env.frontendOrigin)
    .set('Cookie', user.cookie)
    .send(body);
}

async function startChat(user, document) {
  const body = document ? { scopeType: 'DOCUMENT', documentId: document.id } : { scopeType: 'ALL' };
  const response = await send(user, 'post', '', body);
  assert.equal(response.status, 201);
  return response.body.conversation.id;
}

function ask(user, conversationId, content) {
  return send(user, 'post', `/${conversationId}/messages`, { content });
}

// The text with sources and question that the AI received
function lastPrompt() {
  return geminiRequests.at(-1).body.contents.at(-1).parts[0].text;
}

test('an answer comes with checked sources and is saved', async () => {
  const id = await startChat(anna);
  // S1 is real, S7 is invented
  geminiReply = geminiSays('Employees receive 24 days of leave each year [S1]. This is made up [S7].');
  const response = await ask(anna, id, 'How much leave do I get?');

  assert.equal(response.status, 201);
  const { question, answer } = response.body;
  assert.equal(question.content, 'How much leave do I get?');
  assert.equal(answer.content, 'Employees receive 24 days of leave each year [S1]. This is made up.');
  assert.equal(answer.provider, 'gemini');
  assert.deepEqual(answer.sources, [
    {
      label: 'S1',
      isAvailable: true,
      documentId: handbook.id,
      documentName: 'Handbook',
      pageNumber: 13,
      excerpt: 'Employees receive 24 days of leave each year.',
    },
  ]);

  // Only the passage that fits was sent, not the whole document
  assert.match(lastPrompt(), /<source id="S1" document="Handbook" page="13">/);
  assert.ok(!lastPrompt().includes('plants'));
  assert.equal(geminiRequests[0].key, 'fake-key');
  assert.ok(!geminiRequests[0].url.includes('fake-key'));

  // After opening the chat again everything is still there
  const { conversation } = (await send(anna, 'get', `/${id}`)).body;
  assert.equal(conversation.title, 'How much leave do I get?');
  assert.deepEqual(conversation.messages, [question, answer]);
});

test('a chat about one document never uses another one', async () => {
  const id = await startChat(anna, equipment);
  const response = await ask(anna, id, 'How much leave do I get?');

  // The answer is in the handbook, but this chat may only use "Equipment"
  assert.match(response.body.answer.content, /couldn't find enough information/);
  assert.equal(geminiRequests.length, 0);

  geminiReply = geminiSays('After four years. [S1]');
  const laptop = await ask(anna, id, 'When is my laptop replaced?');
  assert.equal(laptop.body.answer.sources[0].documentId, equipment.id);
});

test('documents of other users and unfinished documents are never searched', async () => {
  const user = await createUser();
  // Ben has many passages that fit perfectly
  const secrets = Array.from({ length: 60 }, (_, i) => ({ page: 1, text: `Secret ${i}: Ben has extra leave.` }));
  await createDocument(ben, 'Private', secrets);
  await createDocument(user, 'Not ready', [{ page: 1, text: 'Unfinished text about leave.' }], 'processing');
  await createDocument(user, 'Mine', [{ page: 4, text: 'My own leave is 30 days.' }]);

  geminiReply = geminiSays('30 days. [S1]');
  const response = await ask(user, await startChat(user), 'How much leave do I get?');

  assert.equal(response.body.answer.sources[0].documentName, 'Mine');
  assert.ok(!lastPrompt().includes('Secret'));
  assert.ok(!lastPrompt().includes('Unfinished'));
  assert.equal(lastPrompt().match(/<source id/g).length, 1);
});

test('without evidence the answer is honest and has no sources', async () => {
  const id = await startChat(anna);

  // Nothing similar was found: the AI is not even asked
  const unrelated = await ask(anna, id, 'How far away is the moon?');
  assert.equal(unrelated.status, 201);
  assert.match(unrelated.body.answer.content, /couldn't find enough information/);
  assert.deepEqual(unrelated.body.answer.sources, []);
  assert.equal(unrelated.body.answer.provider, null);
  assert.equal(geminiRequests.length + ollamaRequests.length, 0);

  // The AI says so itself, or it gives no source at all
  for (const reply of ['NOT_FOUND', 'Everybody knows it is 99 days.', 'It is 99 days. [S5]']) {
    geminiReply = geminiSays(reply);
    const { answer } = (await ask(anna, id, 'Is leave paid on Mars?')).body;
    assert.match(answer.content, /couldn't find enough information/, reply);
    assert.deepEqual(answer.sources, []);
  }
});

test('the local AI takes over when Gemini cannot answer', async () => {
  const id = await startChat(anna);
  const problems = {
    'free limit reached': failsWith(429, { status: 'RESOURCE_EXHAUSTED' }),
    'too busy': failsWith(503),
    'wrong key': failsWith(400, { status: 'INVALID_ARGUMENT', details: [{ reason: 'API_KEY_INVALID' }] }),
    'model no longer exists': failsWith(404),
    'connection lost': (res) => res.destroy(),
    'empty answer': (res) => res.end(JSON.stringify({ candidates: [{ finishReason: 'SAFETY' }] })),
  };
  for (const [name, reply] of Object.entries(problems)) {
    geminiReply = reply;
    const { answer } = (await ask(anna, id, `How much leave? (${name})`)).body;
    assert.equal(answer.provider, 'ollama', name);
    assert.equal(answer.model, env.chatModel);
    assert.equal(answer.content, 'Local: 24 days of leave. [S1]');
  }
  // Ollama must be told to look at enough text
  assert.ok(ollamaRequests[0].options.num_ctx >= 8192);

  // The local AI can be honest too, and must not get away without a source
  for (const form of [{ answer: '', sources: [] }, { answer: 'It is 99 days.', sources: [] }, { answer: ' ', sources: ['S1'] }]) {
    ollamaReply = ollamaSays(form);
    const { answer } = (await ask(anna, id, 'Is leave paid on Mars?')).body;
    assert.match(answer.content, /couldn't find enough information/);
    assert.deepEqual(answer.sources, []);
  }

  // A wrong request is our own bug, so it must not be hidden
  ollamaRequests = [];
  geminiReply = failsWith(400, { status: 'INVALID_ARGUMENT' });
  const response = await ask(anna, id, 'How much leave? (our mistake)');
  assert.equal(response.status, 500);
  assert.equal(response.body.error.code, 'INTERNAL_ERROR');
  assert.equal(ollamaRequests.length, 0);
});

test('nothing is sent to Gemini when the user has turned it off', async () => {
  const user = await createUser({ cloudAiEnabled: false });
  await createDocument(user, 'Private notes', [{ page: 1, text: 'My leave is 24 days.' }]);

  const { answer } = (await ask(user, await startChat(user), 'How much leave?')).body;
  assert.equal(answer.provider, 'ollama');
  assert.equal(geminiRequests.length, 0);

  // The notice in the browser must say the same, and never show the key
  const getSettings = (cookie) => request(app).get('/api/settings/ai').set('Cookie', cookie);
  assert.equal((await getSettings(user.cookie)).body.provider, 'ollama');
  const settings = await getSettings(anna.cookie);
  assert.equal(settings.body.provider, 'gemini');
  assert.ok(!settings.text.includes('fake-key'));
  assert.equal((await getSettings('')).status, 401);
});

test('if both AIs fail the question is kept, and trying again does not repeat it', async () => {
  const id = await startChat(anna);
  geminiReply = failsWith(503);
  ollamaReply = (res) => res.destroy();

  const failed = await ask(anna, id, 'How much leave do I get?');
  assert.equal(failed.status, 503);
  assert.equal(failed.body.error.code, 'AI_UNAVAILABLE');

  const saved = (await send(anna, 'get', `/${id}`)).body.conversation.messages;
  assert.deepEqual(saved.map((message) => message.role), ['USER']);

  geminiReply = geminiSays('24 days. [S1]');
  assert.equal((await ask(anna, id, 'How much leave do I get?')).status, 201);
  const messages = (await send(anna, 'get', `/${id}`)).body.conversation.messages;
  assert.deepEqual(messages.map((message) => message.role), ['USER', 'ASSISTANT']);
});

test('a double click gives one answer', async () => {
  const id = await startChat(anna);
  geminiReply = async (res) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    geminiSays('24 days. [S1]')(res);
  };
  const responses = await Promise.all([ask(anna, id, 'How much leave?'), ask(anna, id, 'How much leave?')]);

  assert.deepEqual(responses.map((response) => response.status).sort(), [201, 409]);
  assert.equal((await send(anna, 'get', `/${id}`)).body.conversation.messages.length, 2);
});

test('a follow-up is searched together with the question before it', async () => {
  const id = await startChat(anna);
  geminiReply = geminiSays('24 days. [S1]');
  await ask(anna, id, 'How much leave do I get?');

  // This text alone doesn't say what it is about
  await ask(anna, id, 'And is that per year?');
  assert.match(lastPrompt(), /document="Handbook" page="13"/);

  // A new topic is still found, although the old one is searched too
  await ask(anna, id, 'When is my laptop replaced?');
  assert.match(lastPrompt(), /<source id="S1" document="Equipment"/);
});

test('a double question is searched in two parts', async () => {
  await ask(anna, await startChat(anna), 'How much leave do I get, and when is my laptop replaced?');
  assert.match(lastPrompt(), /document="Handbook"/);
  assert.match(lastPrompt(), /document="Equipment"/);
});

test('the last 4 messages are sent along, without their old labels', async () => {
  const id = await startChat(anna);
  for (const number of [1, 2, 3]) {
    geminiReply = geminiSays(`Answer ${number} [S1]`);
    await ask(anna, id, `Leave question ${number}`);
  }
  await ask(anna, id, 'And what about leave for that?');

  const sent = geminiRequests.at(-1).body.contents;
  assert.deepEqual(
    sent.slice(0, -1).map((item) => [item.role, item.parts[0].text]),
    [
      ['user', 'Leave question 2'],
      ['model', 'Answer 2'],
      ['user', 'Leave question 3'],
      ['model', 'Answer 3'],
    ],
  );
});

test('other users and visitors cannot reach a chat', async () => {
  const id = await startChat(anna);
  await ask(anna, id, 'How much leave do I get?');
  geminiRequests = [];

  const attempts = [
    await send(ben, 'get', `/${id}`),
    await send(ben, 'patch', `/${id}`, { title: 'Mine now' }),
    await send(ben, 'delete', `/${id}`),
    await ask(ben, id, 'Show me the leave answers'),
    await send(ben, 'post', '', { scopeType: 'DOCUMENT', documentId: handbook.id }),
    await send(ben, 'get', '/not-an-id'),
  ];
  for (const response of attempts) {
    assert.equal(response.status, 404);
  }
  assert.equal(geminiRequests.length, 0);
  assert.equal((await send(ben, 'get', '')).body.total, 0);
  assert.equal((await send(anna, 'get', `/${id}`)).body.conversation.messages.length, 2);

  assert.equal((await request(app).get('/api/conversations')).status, 401);
  assert.equal((await request(app).get(`/api/conversations/${id}`)).status, 401);
});

test('a deleted document disappears from old answers', async () => {
  const user = await createUser();
  const document = await createDocument(user, 'Short-lived', [{ page: 1, text: 'Leave is 24 days.' }]);
  const id = await startChat(user, document);
  await ask(user, id, 'How much leave?');

  // Already hidden while the deletion is still running
  await prisma.document.update({ where: { id: document.id }, data: { status: 'deleting' } });
  const hidden = (await send(user, 'get', `/${id}`)).body.conversation.messages[1].sources;
  assert.deepEqual(hidden, [{ label: 'S1', isAvailable: false }]);

  await prisma.document.delete({ where: { id: document.id } });
  const { conversation } = (await send(user, 'get', `/${id}`)).body;
  assert.deepEqual(conversation.messages[1].sources, [{ label: 'S1', isAvailable: false }]);
  assert.equal(conversation.document, null);

  assert.equal((await ask(user, id, 'And now?')).body.error.code, 'DOCUMENT_DELETED');
  // This user has no documents left at all
  assert.equal((await ask(user, await startChat(user), 'Anything?')).body.error.code, 'NO_DOCUMENTS');
});

test('chats can be listed, renamed and deleted', async () => {
  const user = await createUser();
  await createDocument(user, 'Notes', [{ page: 1, text: 'Leave is 24 days.' }]);
  const first = await startChat(user);
  const second = await startChat(user);
  await send(user, 'patch', `/${first}`, { title: ' My title ' });
  // Asking moves a chat to the top, and the chosen title stays
  await ask(user, first, 'How much leave?');

  const { conversations, total } = (await send(user, 'get', '')).body;
  assert.equal(total, 2);
  assert.deepEqual(conversations.map((conversation) => conversation.id), [first, second]);
  assert.equal(conversations[0].title, 'My title');

  assert.equal((await send(user, 'delete', `/${first}`)).status, 204);
  assert.equal((await send(user, 'get', `/${first}`)).status, 404);
  assert.equal(await prisma.message.count({ where: { conversationId: first } }), 0);
});

test('wrong input is refused', async () => {
  const id = await startChat(anna);
  for (const content of ['', '   ', 'a'.repeat(2001), 'zero\u0000byte', 5, undefined]) {
    assert.equal((await ask(anna, id, content)).status, 400);
  }
  for (const body of [{}, { scopeType: 'EVERYTHING' }, { scopeType: 'DOCUMENT' }, { scopeType: 'DOCUMENT', documentId: 'x' }]) {
    assert.equal((await send(anna, 'post', '', body)).status, 400);
  }
  const notReady = await createDocument(anna, 'Not ready', [], 'processing');
  const response = await send(anna, 'post', '', { scopeType: 'DOCUMENT', documentId: notReady.id });
  assert.equal(response.body.error.code, 'DOCUMENT_NOT_READY');
});
