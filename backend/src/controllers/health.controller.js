import { getOllamaModels, isDatabaseUp } from '../services/status.service.js';

// GET /api/health
// Tells us whether the server is alive and can reach the database and Ollama.
export async function getHealth(req, res) {
  const [databaseIsUp, ollamaModels] = await Promise.all([isDatabaseUp(), getOllamaModels()]);

  // Without Ollama people can still log in and open their documents, so we
  // report it but don't call the whole server unhealthy.
  // 503 means "the server is running, but something it needs is not".
  res.status(databaseIsUp ? 200 : 503).json({
    status: databaseIsUp ? 'ok' : 'error',
    database: databaseIsUp ? 'ok' : 'down',
    ollama: ollamaModels ? 'ok' : 'down',
    time: new Date().toISOString(),
  });
}
