import { Prisma } from '@prisma/client';
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { embedQuestion } from './embedding.service.js';

// Finds the chunks whose meaning is closest to the question.
// documentId is null when the user asks all of their documents.
export async function findRelevantChunks(userId, documentId, question) {
  const vector = JSON.stringify(await embedQuestion(question));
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

  const relevantChunks = chunks.filter((chunk) => chunk.similarity >= env.minSimilarity);
  return removeRepeatedText(relevantChunks).slice(0, env.retrievalCount);
}

// The same file uploaded twice would otherwise fill the list with copies
function removeRepeatedText(chunks) {
  const seenTexts = new Set();
  return chunks.filter((chunk) => {
    if (seenTexts.has(chunk.content)) {
      return false;
    }
    seenTexts.add(chunk.content);
    return true;
  });
}
