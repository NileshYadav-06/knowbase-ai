import { randomUUID } from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';
import { tempFolder } from '../services/storage.service.js';

// Multer reads the uploaded file piece by piece and writes it to the temp folder,
// so a big PDF never has to fit in memory.
const receiveFile = multer({
  storage: multer.diskStorage({
    destination: tempFolder,
    filename: (req, file, done) => done(null, randomUUID()),
  }),
  limits: {
    // Multer stops reading as soon as the file gets bigger than this
    fileSize: env.maxUploadMb * 1024 * 1024,
    files: 1,
  },
  // Read file names as UTF-8, so names like "Résumé.pdf" stay correct
  defParamCharset: 'utf8',
  // A quick first check. The browser decides these two values and they can be
  // faked, so the service also looks inside the file.
  fileFilter: (req, file, done) => {
    const hasPdfName = path.extname(file.originalname).toLowerCase() === '.pdf';
    const hasPdfType = file.mimetype === 'application/pdf';

    if (hasPdfName && hasPdfType) {
      done(null, true);
    } else {
      done(new AppError(415, 'NOT_A_PDF', 'Only PDF files can be uploaded.'));
    }
  },
}).single('file');

// Reads one PDF from the form field "file" and describes it in req.file.
export function uploadPdf(req, res, next) {
  receiveFile(req, res, (err) => {
    if (err instanceof multer.MulterError) {
      // Turn Multer's own errors into messages that help the user
      if (err.code === 'LIMIT_FILE_SIZE') {
        return next(new AppError(413, 'FILE_TOO_LARGE', `This file is larger than ${env.maxUploadMb} MB.`));
      }
      return next(new AppError(400, 'INVALID_UPLOAD', 'Please upload one PDF file at a time.'));
    }
    if (err && !err.code) {
      // Errors without a code come from reading a broken or cut-off request.
      // Our own errors and problems with the disk do have a code.
      return next(new AppError(400, 'INVALID_UPLOAD', 'The upload was not complete. Please try again.'));
    }
    if (err) {
      return next(err);
    }
    if (!req.file) {
      return next(new AppError(400, 'FILE_MISSING', 'Please choose a PDF file.'));
    }
    next();
  });
}
