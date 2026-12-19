// Checks whether the parts our app depends on are working.
import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';
import { isGeminiConfigured } from './ai/gemini.js';

const TIMEOUT_MS = 3000;

export async function isDatabaseUp() {
  try {
    // The smallest possible query: it only proves the connection works
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (err) {
    console.error('[status] Database check failed:', err.code || err.name);
    return false;
  }
}

// Returns the names of the installed models, or null if Ollama is not running
export async function getOllamaModels() {
  try {
    const response = await fetch(`${env.ollamaUrl}/api/tags`, { signal: AbortSignal.timeout(TIMEOUT_MS) });
    const data = await response.json();
    // "nomic-embed-text:latest" and "nomic-embed-text" are the same model
    return data.models.map((model) => model.name.replace(/:latest$/, ''));
  } catch {
    return null;
  }
}

// "ok", "failing" or "not-configured". Only asks for the model's description,
// so this check does not use up any of the free answers.
async function checkGemini() {
  if (!isGeminiConfigured()) {
    return 'not-configured';
  }
  try {
    const response = await fetch(`${env.geminiUrl}/v1beta/models/${env.geminiModel}`, {
      headers: { 'x-goog-api-key': env.geminiApiKey },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return response.ok ? 'ok' : 'failing';
  } catch {
    return 'failing';
  }
}

// Are the two AIs working? For the settings page.
export async function getAiStatus() {
  const [ollamaModels, gemini] = await Promise.all([getOllamaModels(), checkGemini()]);

  const neededModels = [env.embeddingModel, env.chatModel];
  return {
    ollama: ollamaModels ? 'ok' : 'down',
    // Models we need but that still have to be downloaded with "ollama pull"
    missingModels: ollamaModels ? neededModels.filter((model) => !ollamaModels.includes(model)) : [],
    gemini,
    geminiModel: env.geminiModel,
  };
}

// Everything at once, for the admin page
export async function getSystemStatus() {
  const [databaseIsUp, aiStatus] = await Promise.all([isDatabaseUp(), getAiStatus()]);
  return { database: databaseIsUp ? 'ok' : 'down', ...aiStatus };
}
