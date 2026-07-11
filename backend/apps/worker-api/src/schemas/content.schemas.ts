import { z } from 'zod';

export const createContentSchema = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters long.')
    .max(100, 'Title cannot exceed 100 characters.'),
  body: z.string().min(10, 'Body must be at least 10 characters long.'),
});
