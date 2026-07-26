import { z } from 'zod';
import { searchFilterSchema } from './SearchFilterValidator';

/**
 * Validator schema checking search query requests.
 */
export const searchRequestSchema = z.object({
  query: z
    .string()
    .min(1, 'Search query term must be provided.')
    .max(200, 'Query exceeds maximum length of 200'),
  filters: searchFilterSchema.optional(),
  options: z
    .object({
      limit: z.number().int().min(1).max(100).optional(),
      offset: z.number().int().min(0).optional(),
      provider: z.string().optional(),
      rankingStrategy: z.string().optional(),
    })
    .optional(),
});
