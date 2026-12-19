import { Prisma } from '@prisma/client';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { embedSearchTexts } from './embedding.service.js';

// Finds the chunks whose meaning is closest to the question.
// documentId is null when the user asks all of their documents.
// previousQuestion is the one before it in the same chat, if there is one.
export async function findRelevantChunks(userId, documentId, question, previousQuestion) {
  const vectors = await embedSearchTexts(getSearchTexts(question, previousQuestion));
  const resultLists = await Promise.all(vectors.map((vector) => searchChunks(userId, documentId, vector)));
  return takeTurns(resultLists, env.retrievalCount);
}

// One question can need more than one search.
function getSearchTexts(question, previousQuestion) {
  const texts = [question];

  // "And the other group?" means nothing without the question before it
  if (previousQuestion) {
    texts.push(`${previousQuestion.slice(0, 500)} ${question}`);
  }

  // "When is the office open, and how long does an espresso take?" asks two
  // things. Searching for both at once finds the middle, which is neither.
  const parts = question.split(/,?\s+and\s+|[?;]\s+/i).filter((part) => part.split(/\s+/).length >= 4);
  if (parts.length > 1) {
    texts.push(...parts.slice(0, 3));
  }
  return texts;
}

async function searchChunks(userId, documentId, embedding) {
  const vector = JSON.stringify(embedding);
  const onlyThisDocument = documentId ? Prisma.sql`AND d."id" = ${documentId}::uuid` : Prisma.empty;

  // First take the chunks this user may search, then compare only those.
  // MATERIALIZED forces that order. The other way around, PostgreSQL could
  // pick the closest chunks of ALL users first, and then have nothing left
  // after removing other people's chunks.
  //
  // <=> is the cosine distance: 0 means the same meaning. We turn it around,
  // so a similarity of 1 is a perfect match.
  const chunks = await prisma.$queryRaw`
    WITH allowed AS MATERIALIZED (
      SELECT c."id", c."documentId", c."pageNumber", c."content", c."embedding", d."name" AS "documentName"
      FROM "DocumentChunk" c
      JOIN "Document" d ON d."id" = c."documentId"
      WHERE d."userId" = ${userId}::uuid AND d."status" = 'ready' ${onlyThisDocument}
    )
    SELECT "id", "documentId", "pageNumber", "content", "documentName",
           1 - ("embedding" <=> ${vector}::vector) AS "similarity"
    FROM allowed
    ORDER BY "embedding" <=> ${vector}::vector
    LIMIT ${env.retrievalCount * 2}`;

  return chunks.filter((chunk) => chunk.similarity >= env.minSimilarity);
}

// Takes the best of every list, then the second best of every list, and so on.
// So every search gets its place, and no topic pushes the others out.
function takeTurns(lists, count) {
  const result = [];
  // The same file uploaded twice would otherwise fill the list with copies
  const seenTexts = new Set();

  for (let rank = 0; rank < env.retrievalCount * 2; rank++) {
    for (const list of lists) {
      const chunk = list[rank];
      if (chunk && !seenTexts.has(chunk.content) && result.length < count) {
        seenTexts.add(chunk.content);
        result.push(chunk);
      }
    }
  }
  return result;
}
