import { Router } from 'express';
import { getFile, getOne, getPage, list, remove, rename, retry, upload } from '../controllers/document.controller.js';
import { AppError } from '../lib/errors.js';
import { uploadLimiter } from '../middleware/rateLimits.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { uploadPdf } from '../middleware/upload.js';
import { validateBody, validateQuery } from '../middleware/validate.js';
import { idSchema, listDocumentsSchema, renameDocumentSchema } from '../schemas/document.schemas.js';

const router = Router();

// Every route below needs a logged-in user
router.use(requireAuth);

// Runs for every route with :id. An id in the wrong format can't belong
// to a document, and PostgreSQL would answer it with an error.
router.param('id', (req, res, next, id) => {
  if (!idSchema.safeParse(id).success) {
    throw new AppError(404, 'DOCUMENT_NOT_FOUND', 'This document does not exist.');
  }
  next();
});

router.get('/', validateQuery(listDocumentsSchema), list);
router.post('/', uploadLimiter, uploadPdf, upload);
router.get('/:id', getOne);
router.get('/:id/file', getFile);
router.get('/:id/pages/:pageNumber', getPage);
router.post('/:id/retry', uploadLimiter, retry);
router.patch('/:id', validateBody(renameDocumentSchema), rename);
router.delete('/:id', remove);

export default router;
