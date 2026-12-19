import { AppError } from '../lib/errors.js';

// Runs when no route matched the request.
export function notFound(req, res, next) {
  next(new AppError(404, 'NOT_FOUND', 'Route not found'));
}

// Express knows this is an error handler because it has 4 parameters.
// Every error in the app ends up here and is sent back in the same shape:
// { error: { code, message, fields? } }
export function errorHandler(err, req, res, next) {
  // Part of the answer was already sent, so we can't send another one.
  // Express then closes the connection for us.
  if (res.headersSent) {
    return next(err);
  }

  // Errors we threw on purpose are safe to show to the user.
  if (err instanceof AppError) {
    const body = { code: err.code, message: err.message };
    if (err.fields) {
      body.fields = err.fields;
    }
    return res.status(err.statusCode).json({ error: body });
  }

  // Errors from Express itself, when the request is broken. That is a
  // mistake of the sender and not a bug, so it doesn't belong in our log.
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: { code: 'INVALID_JSON', message: 'Request body is not valid JSON' },
    });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({
      error: { code: 'REQUEST_TOO_LARGE', message: 'This request is too large.' },
    });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({
      error: { code: 'BAD_REQUEST', message: 'This request is not valid.' },
    });
  }

  // Anything else is a bug. Log the details on the server only,
  // and never send the stack trace to the browser.
  console.error(`[error] ${req.method} ${req.path}:`, describeError(err));
  res.status(500).json({
    error: { code: 'INTERNAL_ERROR', message: 'Something went wrong. Please try again.' },
  });
}

// The message of a Prisma error can contain the data of the query, for example
// a password hash. So for those we log only the name, the code and the place.
function describeError(err) {
  if (!err?.name?.startsWith('Prisma')) {
    return err;
  }
  const places = err.stack.split('\n').filter((line) => line.trim().startsWith('at '));
  return [`${err.name} ${err.code ?? ''}`, ...places].join('\n');
}
