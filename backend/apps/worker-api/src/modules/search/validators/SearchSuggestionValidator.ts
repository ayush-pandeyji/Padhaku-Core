import { z } from 'zod';

/**
 * Validator schema checking search auto-complete/suggestion query requests.
 */
export const searchSuggestionSchema = z.object({
  q: z.string().min(1, 'Suggestion query is required').max(100),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? Number.parseInt(val, 10) : 5)),
});
