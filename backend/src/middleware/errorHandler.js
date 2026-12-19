import { AppError } from '../lib/errors.js';

// Runs when no route matched the request.
export function notFound(req, res, next) {
  next(new AppError(404, 'NOT_FOUND', 'Route not found'));
}

// Express knows this is an error handler because it has 4 parameters.
// Every error in the app ends up here and is sent back in the same shape:
// { error: { code, message, fields? } }
export function errorHandler(err, req, res, next) {
  // Errors we threw on purpose are safe to show to the user.
  if (err instanceof AppError) {
    const body = { code: err.code, message: err.message };
    if (err.fields) {
      body.fields = err.fields;
    }
    return res.status(err.statusCode).json({ error: body });
  }

  // Express sends this when the request body is not valid JSON.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: { code: 'INVALID_JSON', message: 'Request body is not valid JSON' },
    });
  }

  // Anything else is a bug. Log the details on the server only,
  // and never send the stack trace to the browser.
  console.error(`[error] ${req.method} ${req.originalUrl}:`, err);
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' },
  });
}
