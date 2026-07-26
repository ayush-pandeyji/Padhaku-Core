import { z } from 'zod';

/**
 * Validates search request payloads at the router layer.
 */
export const searchRequestSchema = z.object({
  query: z.string().min(1).max(200),
  entityTypes: z.array(z.string()).optional(),
  limit: z.number().int().min(1).max(100).optional(),
  offset: z.number().int().min(0).optional(),
});
