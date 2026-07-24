import { z } from 'zod';

/**
 * Validator schema checking search analytics payload.
 */
export const searchAnalyticsSchema = z.object({
  query: z.string().min(1),
  userId: z.string().min(1),
  executionTimeMs: z.number().int().min(0),
  resultsCount: z.number().int().min(0),
  providerName: z.string().min(1),
});
