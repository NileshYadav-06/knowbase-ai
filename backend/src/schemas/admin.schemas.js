import { z } from 'zod';

export const pageSchema = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),
});
