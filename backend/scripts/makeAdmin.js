// Gives an existing account the admin role, or takes it away:
//   npm run make-admin -- you@example.com
//   npm run make-admin -- you@example.com --remove
//
// This is a command and not a button on purpose. Only someone with access
// to the server can run it, so nobody can become admin through the website.
import { prisma } from '../src/lib/prisma.js';

const [email, option] = process.argv.slice(2);
const role = option === '--remove' ? 'USER' : 'ADMIN';

if (!email) {
  console.error('Add the email of the account: npm run make-admin -- you@example.com');
  process.exit(1);
}

const result = await prisma.user.updateMany({ where: { email: email.trim().toLowerCase() }, data: { role } });
await prisma.$disconnect();

if (result.count === 0) {
  console.error('There is no account with this email. Register in the app first.');
  process.exit(1);
}
console.log(role === 'ADMIN' ? `${email} is now an admin.` : `${email} is no longer an admin.`);
