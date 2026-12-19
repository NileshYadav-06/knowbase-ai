import { rateLimit } from 'express-rate-limit';
import { AppError } from '../lib/errors.js';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

// Used when a limit below is reached
function tooManyAttempts(req, res, next) {
  next(new AppError(429, 'TOO_MANY_ATTEMPTS', 'Too many attempts. Please wait a few minutes and try again.'));
}

// Limits how often one IP address can call login and register.
export const authLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 50,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: tooManyAttempts,
});

// Limits wrong passwords for one account. An attacker can switch IP
// addresses, but they still have to send the same email every time.
// Must run after validateBody, because it needs the cleaned-up email.
export const loginLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  // Successful logins don't count, only failed ones
  skipSuccessfulRequests: true,
  keyGenerator: (req) => req.body.email,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: tooManyAttempts,
});

// Limits how many files one user can upload.
// Must run after requireAuth, because it counts per user.
export const uploadLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 60,
  keyGenerator: (req) => req.user.id,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: tooManyAttempts,
});

// Limits how many questions one user can ask, so a single
// person can't use up the free Gemini limit for everyone.
export const aiLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 60,
  keyGenerator: (req) => req.user.id,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: tooManyAttempts,
});

// Limits wrong guesses of the current password in the account settings.
// One limit for all forms that ask for it, counted per user.
export const passwordCheckLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => req.user.id,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: tooManyAttempts,
});

// Every check asks Ollama and Google, so it must not be called endlessly.
export const statusLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: 60,
  keyGenerator: (req) => req.user.id,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: tooManyAttempts,
});
