import { clearSessionCookie, readSessionCookie } from '../lib/sessionCookie.js';
import { changePassword, deleteAccount, updateProfile } from '../services/user.service.js';

// PATCH /api/users/me
export async function update(req, res) {
  const user = await updateProfile(req.user.id, req.body);
  res.json({ user });
}

// POST /api/users/me/password
export async function updatePassword(req, res) {
  await changePassword(req.user.id, req.body, readSessionCookie(req));
  res.status(204).end();
}

// DELETE /api/users/me
export async function remove(req, res) {
  await deleteAccount(req.user.id, req.body);
  clearSessionCookie(res);
  res.status(204).end();
}
