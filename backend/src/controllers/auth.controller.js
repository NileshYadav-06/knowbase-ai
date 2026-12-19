import { clearSessionCookie, readSessionCookie, setSessionCookie } from '../lib/sessionCookie.js';
import { createSession, deleteSession, loginUser, registerUser } from '../services/auth.service.js';

// POST /api/auth/register
// Creates the account and logs the new user in right away.
export async function register(req, res) {
  const user = await registerUser(req.body);
  const token = await createSession(user.id);

  setSessionCookie(res, token);
  res.status(201).json({ user });
}

// POST /api/auth/login
export async function login(req, res) {
  const user = await loginUser(req.body);
  const token = await createSession(user.id);

  setSessionCookie(res, token);
  res.json({ user });
}

// POST /api/auth/logout
// Works even if the session has already expired, so the user never gets stuck.
export async function logout(req, res) {
  const token = readSessionCookie(req);
  if (token) {
    await deleteSession(token);
  }

  clearSessionCookie(res);
  res.status(204).end();
}

// GET /api/auth/me
// The frontend calls this to find out who is logged in.
export function getCurrentUser(req, res) {
  res.json({ user: req.user });
}
