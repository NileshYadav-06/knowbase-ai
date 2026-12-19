// Loaded before every test file (see "test" in package.json).
// Switches from the real database to a separate one called "<name>_test",
// so tests can never touch your own accounts and documents.
const url = new URL(process.env.DATABASE_URL);

if (!url.pathname.endsWith('_test')) {
  url.pathname = `${url.pathname}_test`;
}
process.env.DATABASE_URL = url.href;
