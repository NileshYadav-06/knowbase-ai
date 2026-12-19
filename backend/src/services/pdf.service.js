import path from 'node:path';
import { setImmediate as letOtherWorkRun } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
// The "legacy" version is the one Mozilla supports for Node.js
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { AppError } from '../lib/errors.js';

// Some PDFs, mostly Asian ones, need these tables to turn codes into letters
const pdfjsFolder = path.dirname(fileURLToPath(import.meta.resolve('pdfjs-dist/package.json')));
const characterMaps = `${path.join(pdfjsFolder, 'cmaps')}/`;

// Reads a PDF and returns its text as a list with one entry per page.
// pages[0] is page 1. Pages without text are kept as "", so the numbers stay right.
export async function extractPages(fileContent) {
  const loadingTask = getDocument({
    data: new Uint8Array(fileContent),
    cMapUrl: characterMaps,
    cMapPacked: true,
    // Only report real errors, not small problems inside the PDF
    verbosity: 0,
  });

  try {
    const pdf = await loadingTask.promise;
    const pages = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      pages.push(cleanText(joinTextPieces(content.items)));
      page.cleanup();

      // Node.js does one thing at a time. Without this break, a PDF with
      // 1,000 pages would block all other requests for more than a second.
      await letOtherWorkRun();
    }
    return pages;
  } catch (err) {
    if (err.name === 'PasswordException') {
      throw new AppError(422, 'PDF_PROTECTED', 'This PDF is protected with a password. Upload a copy without one.');
    }
    console.error('[pdf] Could not read a PDF:', err.name);
    throw new AppError(422, 'PDF_DAMAGED', 'This PDF could not be read. The file may be damaged.');
  } finally {
    // Frees the memory that was used for this PDF
    await loadingTask.destroy();
  }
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
