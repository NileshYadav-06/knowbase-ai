import { z } from 'zod';

export const createConversationSchema = z.discriminatedUnion('scopeType', [
  z.object({ scopeType: z.literal('ALL') }),
  z.object({ scopeType: z.literal('DOCUMENT'), documentId: z.uuid('Choose a document') }),
]);

export const listConversationsSchema = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),
});

export const renameConversationSchema = z.object({
  title: z
    .string('Enter a name')
    .trim()
    .min(1, 'Enter a name')
    .max(200, 'Use at most 200 characters')
    .regex(/^\P{Cc}*$/u, 'The name contains characters that are not allowed'),
});

export const askQuestionSchema = z.object({
  content: z
    .string('Enter a question')
    .trim()
    .min(1, 'Enter a question')
    .max(2000, 'Use at most 2,000 characters')
    // Line breaks and tabs are fine, other control characters are not
    .regex(/^[\P{Cc}\n\r\t]*$/u, 'The question contains characters that are not allowed'),
});
