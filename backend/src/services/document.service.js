// Every function here takes the userId of the logged-in user and uses it in the
// database query. That is what stops people from reaching each other's documents.
import path from 'node:path';
import { AppError } from '../lib/errors.js';
import { prisma } from '../lib/prisma.js';
import { deleteFile, deleteTempFile, keepFile, looksLikePdf } from './storage.service.js';

const DOCUMENTS_PER_PAGE = 20;

// What the browser may see. storageKey is left out: it is an internal detail.
const publicDocumentFields = {
  id: true,
  name: true,
  originalFilename: true,
  sizeBytes: true,
  pageCount: true,
  status: true,
  errorMessage: true,
  createdAt: true,
};

// The same answer for "does not exist" and "belongs to someone else",
// so nobody can find out which document ids are real.
function documentNotFound() {
  return new AppError(404, 'DOCUMENT_NOT_FOUND', 'This document does not exist.');
}

// Removes invisible characters and limits the length. Array.from counts whole
// characters, so an emoji at the end is never cut in half.
function cleanText(text, maxLength) {
  const withoutControlCharacters = text.replace(/\p{Cc}/gu, '').trim();
  return Array.from(withoutControlCharacters).slice(0, maxLength).join('');
}

// "uploadedFile" is what Multer gives us in req.file
export async function createDocument(userId, uploadedFile) {
  let storageKey = null;

  try {
    if (uploadedFile.size === 0) {
      throw new AppError(400, 'FILE_EMPTY', 'This file is empty.');
    }
    if (!(await looksLikePdf(uploadedFile.path))) {
      throw new AppError(415, 'NOT_A_PDF', 'This file is not a valid PDF.');
    }

    storageKey = await keepFile(uploadedFile.path, userId);

    const originalFilename = cleanText(uploadedFile.originalname, 255);
    const nameWithoutPdf = path.parse(originalFilename).name;

    return await prisma.document.create({
      data: {
        userId,
        name: cleanText(nameWithoutPdf, 200) || 'Untitled document',
        originalFilename,
        storageKey,
        sizeBytes: uploadedFile.size,
        status: 'processing',
      },
      select: publicDocumentFields,
    });
  } catch (err) {
    // Don't leave a file behind that no document in the database knows about
    if (storageKey) {
      await deleteFile(storageKey);
    }
    throw err;
  } finally {
    // After a successful upload this file has already been moved
    await deleteTempFile(uploadedFile.path);
  }
}

export async function listDocuments(userId, { search, status, sort, page }) {
  const where = { userId };
  if (status) {
    where.status = status;
  }
  if (search) {
    // % and _ mean "anything" in a database search. The \ makes them normal characters.
    const escapedSearch = search.replace(/[\\%_]/g, '\\$&');
    where.name = { contains: escapedSearch, mode: 'insensitive' };
  }

  const sortOptions = {
    newest: { createdAt: 'desc' },
    oldest: { createdAt: 'asc' },
    name: { name: 'asc' },
  };

  const total = await prisma.document.count({ where });
  const pageCount = Math.max(1, Math.ceil(total / DOCUMENTS_PER_PAGE));
  // After deleting the last document of a page, show the page before it
  const currentPage = Math.min(page, pageCount);

  const documents = await prisma.document.findMany({
    where,
    // The id decides when two documents are equal, so the order never jumps around
    orderBy: [sortOptions[sort], { id: 'asc' }],
    skip: (currentPage - 1) * DOCUMENTS_PER_PAGE,
    take: DOCUMENTS_PER_PAGE,
    select: publicDocumentFields,
  });

  return { documents, total, page: currentPage, pageCount };
}

export async function getDocument(userId, documentId) {
  const document = await prisma.document.findFirst({
    where: { id: documentId, userId },
    select: publicDocumentFields,
  });
  if (!document) {
    throw documentNotFound();
  }
  return document;
}

// Returns what is needed to send the original PDF to its owner
export async function getDocumentFile(userId, documentId) {
  const document = await prisma.document.findFirst({
    where: { id: documentId, userId, status: { not: 'deleting' } },
    select: { name: true, storageKey: true },
  });
  if (!document) {
    throw documentNotFound();
  }
  return document;
}

export async function renameDocument(userId, documentId, name) {
  // updateMany lets us check the owner and change the name in one step
  const result = await prisma.document.updateMany({ where: { id: documentId, userId }, data: { name } });
  if (result.count === 0) {
    throw documentNotFound();
  }
  return getDocument(userId, documentId);
}

// Puts a failed document back in line for the background worker.
export async function retryDocument(userId, documentId) {
  // The status check means a double click can't start the same work twice
  const result = await prisma.document.updateMany({
    where: { id: documentId, userId, status: 'failed' },
    data: { status: 'processing', errorMessage: null, processingAttempts: 0 },
  });

  // Also gives the right answer if this is not the user's document
  const document = await getDocument(userId, documentId);
  if (result.count === 0) {
    throw new AppError(409, 'NOT_FAILED', 'Only failed documents can be tried again.');
  }
  return document;
}

// The text of one page, for the preview
export async function getDocumentPage(userId, documentId, pageNumber) {
  const page = await prisma.documentPage.findFirst({
    where: { documentId, pageNumber, document: { userId, status: 'ready' } },
    select: { pageNumber: true, text: true },
  });
  if (!page) {
    throw new AppError(404, 'PAGE_NOT_FOUND', 'This page does not exist.');
  }
  return page;
}

export async function deleteDocument(userId, documentId) {
  const document = await prisma.document.findFirst({ where: { id: documentId, userId } });
  if (!document) {
    throw documentNotFound();
  }

  // From this moment the document can't be opened or searched any more
  await prisma.document.updateMany({ where: { id: documentId, userId }, data: { status: 'deleting' } });

  try {
    await deleteFile(document.storageKey);
  } catch (err) {
    console.error(`[documents] Could not delete the file of document ${documentId}:`, err.code || err.name);

    // Put the document back, so the user can see it and try again
    const message = 'This document could not be deleted. Please try again.';
    const previousStatus = document.status === 'deleting' ? 'failed' : document.status;
    await prisma.document.updateMany({
      where: { id: documentId, userId },
      data: { status: previousStatus, errorMessage: message },
    });
    throw new AppError(500, 'DELETE_FAILED', message);
  }

  // The database removes the pages and chunks together with the document
  await prisma.document.deleteMany({ where: { id: documentId, userId } });
}
