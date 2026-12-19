import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';

// Protects against CSRF: another website secretly sending a request
// that uses our user's login cookie.
// Browsers always add an Origin header to requests that change data,
// and a website cannot fake it. So we only accept our own frontend.
export function checkOrigin(req, res, next) {
  const onlyReadsData = ['GET', 'HEAD', 'OPTIONS'].includes(req.method);

  if (!onlyReadsData && req.get('origin') !== env.frontendOrigin) {
    throw new AppError(403, 'FORBIDDEN_ORIGIN', 'This request is not allowed.');
  }
  next();
}
