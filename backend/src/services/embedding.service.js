// Turns text into embeddings: lists of 768 numbers that describe the meaning.
// Texts with a similar meaning get similar numbers.
import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';

// Must be the same as vector(768) in prisma/schema.prisma
const VECTOR_SIZE = 768;
const TIMEOUT_MS = 120_000;

// nomic-embed-text was trained with these words in front of the text.
// They tell it whether the text is stored or searched for.
export function embedDocumentTexts(texts) {
  return requestEmbeddings(texts.map((text) => `search_document: ${text}`));
}

export async function embedQuestion(question) {
  const [embedding] = await requestEmbeddings([`search_query: ${question}`]);
  return embedding;
}

async function requestEmbeddings(input) {
  let response;
  try {
    response = await fetch(`${env.ollamaUrl}/api/embed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: env.embeddingModel, input }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    console.error('[embedding] Ollama did not answer:', err.cause?.code || err.name);
    throw new AppError(503, 'OLLAMA_UNAVAILABLE', 'The local AI (Ollama) is not running. Start it and try again.');
  }

  if (response.status === 404) {
    throw new AppError(
      503,
      'MODEL_MISSING',
      `The AI model "${env.embeddingModel}" is not installed. Run "ollama pull ${env.embeddingModel}" and try again.`,
    );
  }

  const data = await response.json().catch(() => null);
  const embeddings = data?.embeddings;
  const isComplete =
    response.ok &&
    embeddings?.length === input.length &&
    embeddings.every((embedding) => embedding.length === VECTOR_SIZE);

  if (!isComplete) {
    console.error('[embedding] Ollama sent an unusable answer, status', response.status);
    throw new AppError(502, 'EMBEDDING_FAILED', 'The local AI could not process this text. Please try again.');
  }
  return embeddings;
}
