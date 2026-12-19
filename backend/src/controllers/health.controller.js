import { prisma } from '../lib/prisma.js';

// GET /api/health
// Tells us whether the server is alive and can reach the database.
// Ollama status will be added when we start using it.
export async function getHealth(req, res) {
  let database = 'ok';

  try {
    // The smallest possible query: it only proves the connection works
    await prisma.$queryRaw`SELECT 1`;
  } catch (err) {
    database = 'down';
    console.error('[health] Database check failed:', err.code || err.name);
  }

  const healthy = database === 'ok';

  // 503 means "the server is running, but something it needs is not"
  res.status(healthy ? 200 : 503).json({
    status: healthy ? 'ok' : 'error',
    database,
    time: new Date().toISOString(),
  });
}
