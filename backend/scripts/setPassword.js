// Sets a new password for an account when someone has forgotten theirs:
//   npm run set-password -- you@example.com
//
// Like make-admin, this only works for someone with access to the server.
import { createInterface } from 'node:readline';
import { Writable } from 'node:stream';
import { prisma } from '../src/lib/prisma.js';
import { newPassword } from '../src/schemas/auth.schemas.js';
import { setPassword } from '../src/services/auth.service.js';

async function main() {
  const email = process.argv[2]?.trim().toLowerCase();
  const user = email ? await prisma.user.findUnique({ where: { email } }) : null;
  if (!user) {
    throw new Error('There is no account with this email. Use: npm run set-password -- you@example.com');
  }

  // Normally a terminal shows what you type. We send that to an output that
  // does nothing, so the password can't be read on the screen.
  const hidden = new Writable({ write: (chunk, encoding, done) => done() });
  const terminal = createInterface({ input: process.stdin, output: hidden, terminal: process.stdin.isTTY });
  const typedLines = terminal[Symbol.asyncIterator]();

  async function ask(text) {
    process.stdout.write(text);
    const { value } = await typedLines.next();
    process.stdout.write('\n');
    return value ?? '';
  }

  console.log('Nothing appears while you type. That is normal.');
  const password = await ask('New password, then Enter: ');
  const repeated = await ask('The same password again, then Enter: ');
  terminal.close();

  // The same rules as on the register page
  const check = newPassword.safeParse(password);
  if (!check.success) {
    throw new Error(check.error.issues[0].message);
  }
  if (password !== repeated) {
    throw new Error('The passwords do not match. Nothing was changed.');
  }

  await setPassword(user.id, password);
  console.log(`Done. You can now log in as ${email} with the new password.`);
}

try {
  await main();
} catch (err) {
  console.error(err.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
