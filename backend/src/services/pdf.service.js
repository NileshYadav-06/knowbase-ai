import { Worker } from 'node:worker_threads';
import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';

const threadFile = new URL('../jobs/readPdf.thread.js', import.meta.url);

const MEGABYTE = 1024 * 1024;
const MAX_MEMORY_MB = 1000;
const CHECK_EVERY_MS = 200;

// Reads a PDF and returns its text as a list with one entry per page.
//
// The work happens in a separate thread. So the server keeps answering other
// people, and we can stop a PDF that needs too much time or memory.
export async function extractPages(fileContent) {
  const result = await runThread(new Uint8Array(fileContent));
  if (result.pages) {
    return result.pages;
  }

  console.error('[pdf] Could not read a PDF:', result.errorName);
  if (result.errorName === 'PasswordException') {
    throw new AppError(422, 'PDF_PROTECTED', 'This PDF is protected with a password. Upload a copy without one.');
  }
  if (['TooMuchText', 'TooSlow', 'TooMuchMemory'].includes(result.errorName)) {
    throw new AppError(422, 'PDF_TOO_COMPLEX', 'This PDF is too big or too complex to be read. Try a smaller part of it.');
  }
  throw new AppError(422, 'PDF_DAMAGED', 'This PDF could not be read. The file may be damaged.');
}

// Resolves with { pages } or { errorName }, and always ends the thread.
function runThread(fileContent) {
  return new Promise((resolve) => {
    const thread = new Worker(threadFile, {
      workerData: fileContent,
      resourceLimits: { maxOldGenerationSizeMb: MAX_MEMORY_MB },
      // Without this, the thread copies the options Node was started with,
      // and it refuses to start with some of them.
      execArgv: [],
      // The thread reads files from strangers, so it gets no passwords or keys.
      // It also keeps "npm run dev" from watching the files the thread loads.
      env: {},
    });
    const startTime = Date.now();
    const startMemory = process.memoryUsage().rss;

    function finish(result) {
      clearInterval(watcher);
      thread.terminate();
      // Only the first call counts, later ones are ignored by the promise
      resolve(result);
    }

    // resourceLimits does not count unpacked file data, so we also
    // watch how much memory the whole server has gained.
    const watcher = setInterval(() => {
      if (Date.now() - startTime > env.maxPdfSeconds * 1000) {
        finish({ errorName: 'TooSlow' });
      } else if (process.memoryUsage().rss - startMemory > MAX_MEMORY_MB * MEGABYTE) {
        finish({ errorName: 'TooMuchMemory' });
      }
    }, CHECK_EVERY_MS);

    thread.on('message', finish);
    thread.on('error', (err) => {
      finish({ errorName: err.code === 'ERR_WORKER_OUT_OF_MEMORY' ? 'TooMuchMemory' : err.name });
    });
    thread.on('exit', () => finish({ errorName: 'ThreadStopped' }));
  });
}
