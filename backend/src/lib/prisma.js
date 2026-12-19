import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { env } from '../config/env.js';

// Prisma 7 talks to PostgreSQL through this adapter.
const adapter = new PrismaPg({
  connectionString: env.databaseUrl,
  // Give up after 5 seconds instead of waiting forever if the database is off
  connectionTimeoutMillis: 5000,
});

// One shared client for the whole app. It keeps a small pool of open
// connections, so we must not create a new client for every request.
export const prisma = new PrismaClient({ adapter });
