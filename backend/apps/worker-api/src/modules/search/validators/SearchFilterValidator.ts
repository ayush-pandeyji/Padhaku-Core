import { z } from 'zod';

/**
 * Validator schema checking search filter query objects.
 */
export const searchFilterSchema = z.object({
  entityType: z.string().optional(),
  entityTypes: z.array(z.string()).optional(),
  platformId: z.string().optional(),
  subject: z.string().optional(),
  branch: z.string().optional(),
  semester: z.number().int().optional(),
  status: z.string().optional(),
  visibility: z.string().optional(),
  tags: z.array(z.string()).optional(),
  dateRange: z
    .object({
      start: z.string().optional(),
      end: z.string().optional(),
    })
    .optional(),
  customFilters: z.record(z.unknown()).optional(),
});
