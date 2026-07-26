// src/modules/intelligence/validators/intelligence.validators.ts
import { z } from 'zod';

export const uploadOptionsSchema = z.object({
  subject: z.string().min(1, 'Subject must be provided').max(100),
  ocrMode: z
    .preprocess((val) => val === 'true' || val === true, z.boolean())
    .optional()
    .default(false),
  extractFormulas: z
    .preprocess((val) => val === 'true' || val === true || val === undefined, z.boolean())
    .optional()
    .default(true),
  generateQuiz: z
    .preprocess((val) => val === 'true' || val === true || val === undefined, z.boolean())
    .optional()
    .default(true),
  generateNotes: z
    .preprocess((val) => val === 'true' || val === true || val === undefined, z.boolean())
    .optional()
    .default(true),
  generateFlashcards: z
    .preprocess((val) => val === 'true' || val === true || val === undefined, z.boolean())
    .optional()
    .default(true),
});

export const reprocessOptionsSchema = z.object({
  ocrMode: z.boolean().optional(),
  extractFormulas: z.boolean().optional(),
  generateQuiz: z.boolean().optional(),
  generateNotes: z.boolean().optional(),
  generateFlashcards: z.boolean().optional(),
});
