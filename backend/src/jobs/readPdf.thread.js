// Reads the text of one PDF. This file runs in its own thread, started by
// services/pdf.service.js. A PDF comes from a stranger and can be made to need
// endless time or memory. In here it can only harm this thread, not the server.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parentPort, workerData } from 'node:worker_threads';
// The "legacy" version is the one Mozilla supports for Node.js
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

// About 3,000 full pages. More than that is not a normal document.
const MAX_TEXT_LENGTH = 10_000_000;

// Some PDFs, mostly Asian ones, need these tables to turn codes into letters
const pdfjsFolder = path.dirname(fileURLToPath(import.meta.resolve('pdfjs-dist/package.json')));
const characterMaps = `${path.join(pdfjsFolder, 'cmaps')}/`;

// Returns the text as a list with one entry per page. pages[0] is page 1.
// Pages without text are kept as "", so the numbers stay right.
async function readPages(fileContent) {
  const loadingTask = getDocument({
    data: fileContent,
    cMapUrl: characterMaps,
    cMapPacked: true,
    // Only report real errors, not small problems inside the PDF
    verbosity: 0,
  });
  const pdf = await loadingTask.promise;

  const pages = [];
  let totalLength = 0;
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const text = cleanText(joinTextPieces(content.items));
    page.cleanup();

    totalLength += text.length;
    if (totalLength > MAX_TEXT_LENGTH) {
      throw Object.assign(new Error('Too much text'), { name: 'TooMuchText' });
    }
    pages.push(text);
  }
  return pages;
}

// A PDF stores text in many small pieces. hasEOL means "this piece ends a line".
function joinTextPieces(pieces) {
  let text = '';
  for (const piece of pieces) {
    text += piece.str;
    if (piece.hasEOL) {
      text += '\n';
    }
  }
  return text;
}

// Tidies up the white space without changing any words
function cleanText(text) {
  return (
    text
      // Replace broken characters that can't be saved
      .toWellFormed()
      // Remove invisible control characters, but keep line breaks and tabs
      .replace(/[^\P{Cc}\n\t]/gu, '')
      // Several spaces or tabs become one space
      .replace(/[^\S\n]+/g, ' ')
      // No spaces at the start or end of a line
      .replace(/ ?\n ?/g, '\n')
      // At most one empty line between two paragraphs
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  );
}

try {
  parentPort.postMessage({ pages: await readPages(workerData) });
} catch (err) {
  // Only the name, so nothing from inside the PDF gets into our log
  parentPort.postMessage({ errorName: err.name });
}
