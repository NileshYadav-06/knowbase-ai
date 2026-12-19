import { createHash, randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import { AppError } from '../lib/errors.js';
import { prisma } from '../lib/prisma.js';

// Each +1 doubles the work. 12 is slow enough to make guessing
// passwords expensive, but still quick for one login.
const BCRYPT_COST = 12;

export const SESSION_LENGTH_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

// The only user fields we ever send to the browser.
// passwordHash is left out on purpose.
export const publicUserFields = { id: true, name: true, email: true, role: true, cloudAiEnabled: true };

// Used when the email is unknown, see loginUser below
const dummyHash = await bcrypt.hash(randomBytes(16).toString('hex'), BCRYPT_COST);

export async function registerUser({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  try {
    return await prisma.user.create({
      data: { name, email, passwordHash },
      select: publicUserFields,
    });
  } catch (err) {
    // P2002 = the email already exists. We let the database decide instead of
    // checking first, so two sign-ups at the same moment can't both succeed.
    if (err.code === 'P2002') {
      const message = 'An account cannot be created with this email.';
      throw new AppError(409, 'EMAIL_TAKEN', message, { email: message });
    }
    throw err;
  }
}

export async function loginUser({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });

  // Compare against something even when the email is unknown. Otherwise the
  // reply would be faster, and that would reveal which emails have accounts.
  const passwordIsCorrect = await bcrypt.compare(password, user ? user.passwordHash : dummyHash);

  if (!user || !passwordIsCorrect) {
    // Same message for both cases, for the same reason
    throw new AppError(401, 'INVALID_CREDENTIALS', 'Email or password is incorrect.');
  }

  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    cloudAiEnabled: user.cloudAiEnabled,
  };
}

export async function isCorrectPassword(userId, password) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  return user !== null && bcrypt.compare(password, user.passwordHash);
}

// Also logs the account out everywhere, so someone who knew
// the old password can't stay logged in. Only the session of
// "tokenToKeep" survives, if there is one.
export async function setPassword(userId, password, tokenToKeep) {
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  await prisma.$transaction([
    prisma.user.update({ where: { id: userId }, data: { passwordHash } }),
    prisma.session.deleteMany({
      where: { userId, tokenHash: { not: tokenToKeep ? hashToken(tokenToKeep) : '' } },
    }),
  ]);
}

// The token is long and random, so a fast hash is fine here.
// (Passwords need slow bcrypt because people choose guessable ones.)
function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

// Creates a login session and returns the secret token for the cookie.
export async function createSession(userId) {
  // Clean up this user's old sessions while we are here
  await prisma.session.deleteMany({ where: { userId, expiresAt: { lte: new Date() } } });

  const token = randomBytes(32).toString('base64url');
  await prisma.session.create({
    data: {
      userId,
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + SESSION_LENGTH_MS),
    },
  });
  await prisma.user.update({ where: { id: userId }, data: { lastLoginAt: new Date() } });
  return token;
}

// Returns the logged-in user, or null if the session is unknown or expired.
export async function findUserByToken(token) {
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { expiresAt: true, user: { select: publicUserFields } },
  });

  if (!session || session.expiresAt <= new Date()) {
    return null;
  }
  return session.user;
}

export async function deleteSession(token) {
  // deleteMany does not complain if the session is already gone
  await prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
}
