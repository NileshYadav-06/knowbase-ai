import { AppError } from '../lib/errors.js';
import { readSessionCookie } from '../lib/sessionCookie.js';
import { findUserByToken } from '../services/auth.service.js';

// Put this in front of every private route.
// It finds out who is logged in and saves them as req.user.
// Controllers must always use req.user.id, never an id sent by the browser.
export async function requireAuth(req, res, next) {
  const token = readSessionCookie(req);
  const user = token ? await findUserByToken(token) : null;

  if (!user) {
    throw new AppError(401, 'NOT_LOGGED_IN', 'Please log in to continue.');
  }

  req.user = user;
  next();
}
