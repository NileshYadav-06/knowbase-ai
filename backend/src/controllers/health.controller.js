import { env } from '../config/env.js';
import { prisma } from '../lib/prisma.js';

// GET /api/health
// Tells us whether the server is alive and can reach the database and Ollama.
export async function getHealth(req, res) {
  let database = 'ok';

  try {
    // The smallest possible query: it only proves the connection works
    await prisma.$queryRaw`SELECT 1`;
  } catch (err) {
    database = 'down';
    console.error('[health] Database check failed:', err.code || err.name);
  }

  // Without Ollama people can still log in and open their documents,
  // so we report it but don't call the whole server unhealthy.
  let ollama = 'ok';
  try {
    await fetch(`${env.ollamaUrl}/api/version`, { signal: AbortSignal.timeout(2000) });
  } catch {
    ollama = 'down';
  }

  const healthy = database === 'ok';

  // 503 means "the server is running, but something it needs is not"
  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'error',
    database,
    ollama,
    time: new Date().toISOString(),
  });
}
