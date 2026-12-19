import { after, test } from 'node:test';
import assert from 'node:assert/strict';

// Point this test at a port where no database is running.
// This must happen before the app is loaded, so we import it afterwards.
// (Node runs every test file in its own process, so other tests are not affected.)
process.env.DATABASE_URL = 'postgresql://nobody:secret-password@localhost:5999/nothing';

const { createApp } = await import('../src/app.js');
const { prisma } = await import('../src/lib/prisma.js');

after(() => prisma.$disconnect());

test('health check returns 503 and hides details when the database is off', async () => {
  const server = createApp().listen(0);
  await new Promise((resolve) => server.once('listening', resolve));

  try {
    const response = await fetch(`http://localhost:${server.address().port}/api/health`);
    const text = await response.text();

    assert.equal(response.status, 503);
    assert.equal(JSON.parse(text).database, 'down');

    // The browser must never see connection details
    assert.ok(!text.includes('5999'));
    assert.ok(!text.includes('secret-password'));
  } finally {
    server.close();
  }
});
