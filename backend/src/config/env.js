// Reads settings from environment variables in one place,
// so the rest of the code never touches process.env directly.
import path from 'node:path';

const nodeEnv = process.env.NODE_ENV || 'development';

function readPositiveNumber(name, defaultValue) {
  const value = Number(process.env[name] || defaultValue);
  if (!Number.isInteger(value) || value <= 0) {
    throw new Error(`${name} must be a positive whole number`);
  }
  return value;
}

// How similar a passage must be to the question, from 0 to 1.
// Passages below this value are never shown to the AI.
const minSimilarity = Number(process.env.MIN_SIMILARITY || 0.5);
if (!(minSimilarity >= 0 && minSimilarity <= 1)) {
  throw new Error('MIN_SIMILARITY must be a number from 0 to 1');
}

// The address of the Next.js app. Only requests from this origin
// are allowed to change data (see middleware/checkOrigin.js).
const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';

// There is no safe default for the database, so stop early with a clear message.
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is missing. Copy .env.example to .env and fill it in.');
}

// Relative paths start from the backend folder, no matter where the server was started
const backendFolder = path.resolve(import.meta.dirname, '../..');

// Measured in characters. One token is about 4 characters of English,
// so this is about 800 tokens per chunk, with about 120 tokens of overlap.
const chunkSize = readPositiveNumber('CHUNK_SIZE', 3200);
const chunkOverlap = readPositiveNumber('CHUNK_OVERLAP', 480);
if (chunkOverlap >= chunkSize / 2) {
  throw new Error('CHUNK_OVERLAP must be less than half of CHUNK_SIZE');
}

export const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  port: readPositiveNumber('PORT', 4000),
  frontendOrigin,
  databaseUrl,
  storageFolder: path.resolve(backendFolder, process.env.STORAGE_FOLDER || 'storage'),
  maxUploadMb: readPositiveNumber('MAX_UPLOAD_MB', 20),
  ollamaUrl: process.env.OLLAMA_URL || 'http://localhost:11434',
  embeddingModel: process.env.EMBEDDING_MODEL || 'nomic-embed-text',
  maxPdfSeconds: readPositiveNumber('MAX_PDF_SECONDS', 60),
  chunkSize,
  chunkOverlap,
  retrievalCount: readPositiveNumber('RETRIEVAL_COUNT', 5),
  minSimilarity,
  historyCount: readPositiveNumber('HISTORY_COUNT', 4),
  maxAnswerTokens: readPositiveNumber('MAX_ANSWER_TOKENS', 800),
  chatModel: process.env.CHAT_MODEL || 'qwen2.5:3b',
  // Without a key the app simply uses the local AI
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiUrl: process.env.GEMINI_URL || 'https://generativelanguage.googleapis.com',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  geminiThinking: process.env.GEMINI_THINKING || 'minimal',
};
