// Reads settings from environment variables in one place,
// so the rest of the code never touches process.env directly.

const nodeEnv = process.env.NODE_ENV || 'development';

const port = Number(process.env.PORT || 4000);
if (!Number.isInteger(port) || port <= 0) {
  throw new Error('PORT must be a positive whole number');
}

// The address of the Next.js app. Only requests from this origin
// are allowed to change data (checked later in the auth phase).
const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';

// There is no safe default for the database, so stop early with a clear message.
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL is missing. Copy .env.example to .env and fill it in.');
}

export const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  port,
  frontendOrigin,
  databaseUrl,
};
