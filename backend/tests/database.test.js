// Checks the rules that the database itself enforces: unique values,
// what gets deleted together, and the vector search.
// It uses the separate test database and only touches users it created itself.
import { after, test } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { prisma } from '../src/lib/prisma.js';

const createdUserIds = [];

after(async () => {
  // Deleting the test users also deletes everything they own
  await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
  await prisma.$disconnect();
});

// Makes a vector of 768 zeros with a single 1 at the given position.
// Two different positions give two completely different vectors.
function makeVector(position) {
  const numbers = new Array(768).fill(0);
  numbers[position] = 1;
  return `[${numbers.join(',')}]`;
}

async function createUser() {
  const user = await prisma.user.create({
    data: { email: `test-${randomUUID()}@example.test`, name: 'Test', passwordHash: 'not-a-real-hash' },
  });
  createdUserIds.push(user.id);
  return user;
}

async function createChunk(documentId, chunkIndex, vector) {
  const rows = await prisma.$queryRaw`
    INSERT INTO "DocumentChunk" ("documentId", "chunkIndex", "pageNumber", "content", "embedding")
    VALUES (${documentId}::uuid, ${chunkIndex}, 1, ${`chunk ${chunkIndex}`}, ${vector}::vector)
    RETURNING "id"`;
  return rows[0].id;
}

// Creates a user with one document, one page, two chunks,
// and one conversation whose answer cites the first chunk.
async function createFullExample() {
  const user = await createUser();

  const document = await prisma.document.create({
    data: {
      userId: user.id,
      name: 'Handbook',
      originalFilename: 'handbook.pdf',
      storageKey: randomUUID(),
      sizeBytes: 1000,
      status: 'ready',
      pages: { create: { pageNumber: 1, text: 'Page one' } },
    },
  });
  const chunkId = await createChunk(document.id, 0, makeVector(0));
  await createChunk(document.id, 1, makeVector(1));

  const conversation = await prisma.conversation.create({
    data: { userId: user.id, title: 'Test chat', scopeType: 'DOCUMENT', documentId: document.id },
  });
  const message = await prisma.message.create({
    data: {
      conversationId: conversation.id,
      role: 'ASSISTANT',
      content: 'An answer [S1]',
      sources: { create: { chunkId, label: 'S1', rank: 1, similarity: 0.9 } },
    },
  });
  await prisma.session.create({
    data: { userId: user.id, tokenHash: randomUUID(), expiresAt: new Date() },
  });

  return { user, document, conversation, message };
}

test('the same email cannot be used twice', async () => {
  const user = await createUser();

  // P2002 is Prisma's code for "this value must be unique"
  await assert.rejects(
    prisma.user.create({ data: { email: user.email, name: 'Copy', passwordHash: 'x' } }),
    { code: 'P2002' },
  );
});

test('a document cannot have the same chunk number twice', async () => {
  const { document } = await createFullExample();

  await assert.rejects(createChunk(document.id, 0, makeVector(5)), /duplicate key|23505/);
});

test('a vector with the wrong size is rejected', async () => {
  const { document } = await createFullExample();

  await assert.rejects(createChunk(document.id, 9, '[1,2,3]'), /expected 768 dimensions/);
});

test('deleting a document removes its text but keeps the conversation', async () => {
  const { document, conversation, message } = await createFullExample();

  await prisma.document.delete({ where: { id: document.id } });

  assert.equal(await prisma.documentPage.count({ where: { documentId: document.id } }), 0);
  assert.equal(await prisma.documentChunk.count({ where: { documentId: document.id } }), 0);

  const savedConversation = await prisma.conversation.findUnique({ where: { id: conversation.id } });
  assert.equal(savedConversation.documentId, null);

  // The citation is still there, but no longer points to any text
  const source = await prisma.messageSource.findFirst({ where: { messageId: message.id } });
  assert.equal(source.chunkId, null);
});

test('deleting a conversation removes its messages and citations', async () => {
  const { document, conversation, message } = await createFullExample();

  await prisma.conversation.delete({ where: { id: conversation.id } });

  assert.equal(await prisma.message.count({ where: { conversationId: conversation.id } }), 0);
  assert.equal(await prisma.messageSource.count({ where: { messageId: message.id } }), 0);
  assert.equal(await prisma.document.count({ where: { id: document.id } }), 1);
});

test('deleting a user removes everything they own, and nothing else', async () => {
  const deleted = await createFullExample();
  const other = await createFullExample();

  await prisma.user.delete({ where: { id: deleted.user.id } });

  const userId = deleted.user.id;
  assert.equal(await prisma.session.count({ where: { userId } }), 0);
  assert.equal(await prisma.document.count({ where: { userId } }), 0);
  assert.equal(await prisma.documentChunk.count({ where: { documentId: deleted.document.id } }), 0);
  assert.equal(await prisma.conversation.count({ where: { userId } }), 0);
  assert.equal(await prisma.messageSource.count({ where: { messageId: deleted.message.id } }), 0);

  assert.equal(await prisma.document.count({ where: { userId: other.user.id } }), 1);
  assert.equal(await prisma.documentChunk.count({ where: { documentId: other.document.id } }), 2);
});

test('vector search finds the closest chunk and only searches the owner', async () => {
  const mine = await createFullExample();
  // Another user has chunks with exactly the same vectors
  await createFullExample();

  // <=> is the cosine distance: 0 means the same direction, 1 means unrelated
  const rows = await prisma.$queryRaw`
    SELECT c."documentId", c."chunkIndex", (c."embedding" <=> ${makeVector(1)}::vector) AS distance
    FROM "DocumentChunk" c
    JOIN "Document" d ON d."id" = c."documentId"
    WHERE d."userId" = ${mine.user.id}::uuid AND d."status" = 'ready'
    ORDER BY distance
    LIMIT 5`;

  assert.equal(rows.length, 2);
  assert.equal(rows[0].chunkIndex, 1);
  assert.equal(rows[0].distance, 0);
  assert.ok(rows.every((row) => row.documentId === mine.document.id));
});
