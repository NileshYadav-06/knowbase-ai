import { AppError } from '../lib/errors.js';

// Must run after requireAuth. The role comes from our database and is read
// again for every request, so a browser can't just claim to be an admin,
// and taking the role away works immediately.
export function requireAdmin(req, res, next) {
  if (req.user.role !== 'ADMIN') {
    throw new AppError(403, 'ADMIN_ONLY', 'Only the administrator can see this.');
  }
  next();
}
