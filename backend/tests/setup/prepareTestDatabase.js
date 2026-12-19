// Runs once before the tests. Creates the test database if it doesn't
// exist yet, and gives it the same tables as the real one.
import { spawnSync } from 'node:child_process';
import './useTestDatabase.js';

const result = spawnSync(process.execPath, ['node_modules/prisma/build/index.js', 'migrate', 'deploy'], {
  encoding: 'utf8',
});

// Only show Prisma's messages when something went wrong
if (result.status !== 0) {
  console.error(result.stdout, result.stderr);
  process.exit(1);
}
