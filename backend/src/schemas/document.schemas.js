import { z } from 'zod';

// No invisible control characters (PostgreSQL can't store some of them)
const noControlCharacters = /^\P{Cc}*$/u;

// What can come after the ? in GET /api/documents?search=...&status=...
export const listDocumentsSchema = z.object({
  search: z.string().trim().max(200).regex(noControlCharacters).default(''),
  status: z.enum(['uploading', 'processing', 'ready', 'failed', 'deleting']).optional(),
  sort: z.enum(['newest', 'oldest', 'name']).default('newest'),
  page: z.coerce.number().int().min(1).max(100000).default(1),
});

export const renameDocumentSchema = z.object({
  name: z
    .string('Enter a name')
    .trim()
    .min(1, 'Enter a name')
    .max(200, 'Use at most 200 characters')
    .regex(noControlCharacters, 'The name contains characters that are not allowed'),
});

export const idSchema = z.uuid();

export const pageNumberSchema = z.coerce.number().int().min(1).max(1000000);
