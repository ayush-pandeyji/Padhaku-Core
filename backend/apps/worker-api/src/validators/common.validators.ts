import { z } from 'zod';

// Standard UUID regex (validates both UUID v4 and UUID v7, matching standard 8-4-4-4-12 hex layout)
export const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Reusable Zod Schemas
export const uuidSchema = z.string().regex(uuidRegex, { message: 'Must be a valid UUID (v4/v7).' });

export const emailSchema = z
  .string()
  .email({ message: 'Must be a valid email address.' })
  .max(255, { message: 'Email address must not exceed 255 characters.' });

export const paginationSchema = z.object({
  page: z
    .string()
    .optional()
    .transform((val) => (val ? Number.parseInt(val, 10) : 1))
    .refine((val) => !Number.isNaN(val) && val > 0, {
      message: 'Page must be a positive integer.',
    }),
  limit: z
    .string()
    .optional()
    .transform((val) => (val ? Number.parseInt(val, 10) : 10))
    .refine((val) => !Number.isNaN(val) && val > 0 && val <= 100, {
      message: 'Limit must be a positive integer between 1 and 100.',
    }),
});

// Matches lowercase kebab-case strings (e.g. "b-tree-indexing-and-storage")
export const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const slugSchema = z
  .string()
  .regex(slugRegex, { message: 'Slug must be in lowercase kebab-case (e.g. subject-slug-123).' })
  .min(2, { message: 'Slug must be at least 2 characters long.' })
  .max(250, { message: 'Slug must not exceed 250 characters.' });
