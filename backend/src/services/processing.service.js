// Turns an uploaded PDF into searchable text:
// read the pages -> cut them into chunks -> get an embedding for every chunk
import { Prisma } from '@prisma/client';
import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';
import { prisma } from '../lib/prisma.js';
import { splitIntoChunks } from './chunking.service.js';
import { embedDocumentTexts } from './embedding.service.js';
import { extractPages } from './pdf.service.js';
import { readStoredFile } from './storage.service.js';

// How many chunks we send to Ollama and save at the same time
const BATCH_SIZE = 16;

// If the server stops in the middle of a document, it starts that document
// again. After this many tries we give up, in case the document is the cause.
const MAX_ATTEMPTS = 3;

// Takes the document that has waited longest and processes it.
// Returns false when there is nothing to do.
export async function processNextDocument() {
  const document = await prisma.document.findFirst({
    where: { status: 'processing' },
    orderBy: { createdAt: 'asc' },
  });
  if (!document) {
    return false;
  }

  try {
    await processDocument(document);
  } catch (err) {
    await markAsFailed(document.id, err);
  }
  return true;
}

async function processDocument(document) {
  if (document.processingAttempts >= MAX_ATTEMPTS) {
    throw new AppError(500, 'TOO_MANY_ATTEMPTS', 'Reading this document was interrupted several times.');
  }
  await prisma.document.updateMany({
    where: { id: document.id },
    data: { processingAttempts: { increment: 1 } },
  });

  // Remove what an earlier, unfinished attempt left behind.
  // Otherwise the same text would be saved twice.
  await prisma.$transaction([
    prisma.documentPage.deleteMany({ where: { documentId: document.id } }),
    prisma.documentChunk.deleteMany({ where: { documentId: document.id } }),
  ]);

  const pages = await extractPages(await readStoredFile(document.storageKey));
  const chunks = createChunks(pages);
  if (chunks.length === 0) {
    throw new AppError(
      422,
      'NO_TEXT',
      'No readable text was found. Scanned pages and images of text are not supported yet.',
    );
  }

  await prisma.documentPage.createMany({
    data: pages.map((text, index) => ({ documentId: document.id, pageNumber: index + 1, text })),
  });

  for (let start = 0; start < chunks.length; start += BATCH_SIZE) {
    await saveChunks(document.id, chunks.slice(start, start + BATCH_SIZE));
  }

  // The last step makes the document searchable. The status check matters:
  // if the user deleted it in the meantime, it must not come back.
  await prisma.document.updateMany({
    where: { id: document.id, status: 'processing' },
    data: {
      status: 'ready',
      pageCount: pages.length,
      embeddingModel: env.embeddingModel,
      errorMessage: null,
    },
  });
}

// Every chunk comes from exactly one page, so a citation
// can always name the right page.
function createChunks(pages) {
  const chunks = [];
  pages.forEach((text, index) => {
    for (const content of splitIntoChunks(text, env.chunkSize, env.chunkOverlap)) {
      chunks.push({ chunkIndex: chunks.length, pageNumber: index + 1, content });
    }
  });
  return chunks;
}

async function saveChunks(documentId, chunks) {
  const embeddings = await embedDocumentTexts(chunks.map((chunk) => chunk.content));

  // Prisma can't write vectors itself, so this is our own SQL.
  // The ${...} values are sent separately from the SQL, which makes it safe.
  const rows = chunks.map((chunk, index) => {
    const vector = JSON.stringify(embeddings[index]);
    return Prisma.sql`(${documentId}::uuid, ${chunk.chunkIndex}, ${chunk.pageNumber}, ${chunk.content}, ${vector}::vector)`;
  });
  await prisma.$executeRaw`
    INSERT INTO "DocumentChunk" ("documentId", "chunkIndex", "pageNumber", "content", "embedding")
    VALUES ${Prisma.join(rows)}`;
}

async function markAsFailed(documentId, err) {
  // Our own errors have a message for the user. Anything else is a bug,
  // so the user gets a general message and the log gets the error code.
  const message = err instanceof AppError ? err.message : 'This document could not be processed. Please try again.';

  const result = await prisma.document.updateMany({
    where: { id: documentId, status: 'processing' },
    data: { status: 'failed', errorMessage: message },
  });
  if (result.count === 0) {
    // The user deleted the document while we were working on it
    return;
  }

  // Remove the half-finished text. It was never searchable.
  await prisma.$transaction([
    prisma.documentPage.deleteMany({ where: { documentId } }),
    prisma.documentChunk.deleteMany({ where: { documentId } }),
  ]);
  console.error(`[processing] Document ${documentId} failed:`, err.code || err.name);
}
