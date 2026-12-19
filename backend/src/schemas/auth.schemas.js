import { z } from 'zod';

// These describe what a valid request body looks like.
// The validateBody middleware checks every request against them.

// Trimmed and lowercased, so "Sam@Mail.com " and "sam@mail.com" are one account
const email = z
  .string('Enter your email')
  .trim()
  .toLowerCase()
  .max(254, 'This email is too long')
  .pipe(z.email('Enter a valid email address'));

export const personName = z
  .string('Enter your name')
  .trim()
  .min(1, 'Enter your name')
  .max(100, 'Use at most 100 characters')
  // No invisible control characters (PostgreSQL can't store some of them)
  .regex(/^\P{Cc}*$/u, 'Your name contains characters that are not allowed');

export const newPassword = z
  .string('Enter a password')
  .min(8, 'Use at least 8 characters')
  // bcrypt ignores everything after 72 bytes, so we refuse longer
  // passwords instead of silently cutting them
  .refine((value) => Buffer.byteLength(value) <= 72, 'This password is too long');

export const registerSchema = z
  .object({
    name: personName,
    email,
    password: newPassword,
    confirmPassword: z.string('Enter your password again'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'The passwords do not match',
  });

export const loginSchema = z.object({
  email,
  password: z.string('Enter your password').min(1, 'Enter your password').max(200, 'This password is too long'),
});
