import { z } from 'zod';
import { newPassword, personName } from './auth.schemas.js';

// Both fields are optional, so the page can change one without the other.
// Anything else in the request, like "role", is thrown away by zod.
export const updateProfileSchema = z.object({
  name: personName.optional(),
  cloudAiEnabled: z.boolean().optional(),
});

const currentPassword = z
  .string('Enter your current password')
  .min(1, 'Enter your current password')
  .max(200, 'This password is too long');

export const changePasswordSchema = z
  .object({
    currentPassword,
    newPassword,
    confirmPassword: z.string('Enter your new password again'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'The passwords do not match',
  });

export const deleteAccountSchema = z.object({ currentPassword });
