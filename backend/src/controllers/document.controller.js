import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';
import { pageNumberSchema } from '../schemas/document.schemas.js';
import {
  createDocument,
  deleteDocument,
  getDocument,
  getDocumentFile,
  getDocumentPage,
  listDocuments,
  renameDocument,
  retryDocument,
} from '../services/document.service.js';
import { uploadsFolder } from '../services/storage.service.js';

// POST /api/documents
// 202 means "accepted": the file is saved, but reading its text still has to happen.
export async function upload(req, res) {
  const document = await createDocument(req.user.id, req.file);
  res.status(202).json({ document });
}

// GET /api/documents
export async function list(req, res) {
  const result = await listDocuments(req.user.id, req.filters);
  // The upload form uses maxUploadMb to warn about big files before sending them
  res.json({ ...result, maxUploadMb: env.maxUploadMb });
}

// GET /api/documents/:id
export async function getOne(req, res) {
  const document = await getDocument(req.user.id, req.params.id);
  res.json({ document });
}

// GET /api/documents/:id/file
// Sends the original PDF. This is the only way to reach an uploaded file.
export async function getFile(req, res, next) {
  const { name, storageKey } = await getDocumentFile(req.user.id, req.params.id);

  const options = {
    root: uploadsFolder,
    // Keep our own "no-store" header, so browsers don't save private files
    cacheControl: false,
    headers: {
      'Content-Type': 'application/pdf',
      // "inline" opens the PDF in the browser. The name is used when it is saved.
      'Content-Disposition': `inline; filename*=UTF-8''${encodeFilename(`${name}.pdf`)}`,
    },
  };

  res.sendFile(storageKey, options, (err) => {
    // If sending already started, the user probably just closed the tab
    if (err && !res.headersSent) {
      console.error(`[documents] Could not send the file of document ${req.params.id}:`, err.code || err.name);
      next(new AppError(404, 'FILE_NOT_FOUND', 'The file of this document could not be found.'));
    }
  });
}

// encodeURIComponent skips a few characters that are not allowed in this header
function encodeFilename(name) {
  return encodeURIComponent(name).replace(/['()*]/g, (char) => `%${char.charCodeAt(0).toString(16)}`);
}

// GET /api/documents/:id/pages/:pageNumber
export async function getPage(req, res) {
  const pageNumber = pageNumberSchema.safeParse(req.params.pageNumber);
  if (!pageNumber.success) {
    throw new AppError(404, 'PAGE_NOT_FOUND', 'This page does not exist.');
  }
  const page = await getDocumentPage(req.user.id, req.params.id, pageNumber.data);
  res.json({ page });
}

// POST /api/documents/:id/retry
export async function retry(req, res) {
  const document = await retryDocument(req.user.id, req.params.id);
  res.status(202).json({ document });
}

// PATCH /api/documents/:id
export async function rename(req, res) {
  const document = await renameDocument(req.user.id, req.params.id, req.body.name);
  res.json({ document });
}

// DELETE /api/documents/:id
export async function remove(req, res) {
  await deleteDocument(req.user.id, req.params.id);
  res.status(204).end();
}
