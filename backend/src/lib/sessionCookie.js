import { env } from '../config/env.js';
import { SESSION_LENGTH_MS } from '../services/auth.service.js';

// The frontend also uses this name, in frontend/src/proxy.js
const COOKIE_NAME = 'knowbase_session';

const cookieOptions = {
  // JavaScript in the browser can't read it, so a script attack can't steal it
  httpOnly: true,
  // Not sent when another website makes a POST request to us
  sameSite: 'lax',
  // Only sent over HTTPS in production. Local development uses plain http.
  secure: env.isProduction,
  path: '/',
};

export function readSessionCookie(req) {
  return req.cookies[COOKIE_NAME];
}

export function setSessionCookie(res, token) {
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: SESSION_LENGTH_MS });
}

export function clearSessionCookie(res) {
  res.clearCookie(COOKIE_NAME, cookieOptions);
}
