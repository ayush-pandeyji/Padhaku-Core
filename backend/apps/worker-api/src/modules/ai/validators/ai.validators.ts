// src/modules/ai/validators/ai.validators.ts
import { z } from 'zod';

export const noteRequestSchema = z.object({
  subject: z.string().min(1, 'Subject is required.'),
  semester: z.string().optional(),
  branch: z.string().optional(),
  university: z.string().optional(),
  noteType: z.string().min(1, 'Note type is required.'),
  options: z
    .object({
      language: z.string().default('en'),
      maxLength: z.number().optional(),
      formatter: z.enum(['markdown', 'html', 'json', 'plain']).default('markdown'),
      publish: z.enum(['none', 'draft', 'publish']).default('none'),
    })
    .optional(),
});

export const pyqQuerySchema = z.object({
  subject: z.string().min(1, 'Subject is required.'),
  branch: z.string().optional(),
  semester: z.string().optional(),
  university: z.string().optional(),
  examType: z
    .enum(['mid_term', 'end_term', 'internal', 'external', 'competitive', 'gate', 'upsc'])
    .optional(),
  difficulty: z.enum(['easy', 'medium', 'hard', 'all']).optional(),
  fromYear: z.preprocess(
    (val) => (val ? Number(val) : undefined),
    z.number().min(2000).max(2100).optional(),
  ),
  toYear: z.preprocess(
    (val) => (val ? Number(val) : undefined),
    z.number().min(2000).max(2100).optional(),
  ),
  limit: z.preprocess(
    (val) => (val ? Number(val) : undefined),
    z.number().min(1).max(100).optional(),
  ),
  topics: z.array(z.string()).optional(),
  marks: z.preprocess((val) => (val ? Number(val) : undefined), z.number().optional()),
  includeModelAnswer: z.preprocess((val) => val === 'true' || val === true, z.boolean().optional()),
  generateNotes: z.preprocess((val) => val === 'true' || val === true, z.boolean().optional()),
});

export const quizRequestSchema = z.object({
  subject: z.string().min(1, 'Subject is required.'),
  branch: z.string().optional(),
  semester: z.string().optional(),
  numQuestions: z.preprocess((val) => Number(val), z.number().min(1).max(100)),
  difficulty: z.enum(['easy', 'medium', 'hard', 'all']).optional(),
  topics: z.array(z.string()).optional(),
  creatorId: z.string().optional(),
  title: z.string().optional(),
});

export const socialPostRequestSchema = z.object({
  platform: z.enum(['linkedin', 'twitter', 'instagram', 'telegram', 'whatsapp', 'facebook']),
  subject: z.string().min(1, 'Subject is required.'),
  campaignName: z.string().optional(),
  audienceType: z.string().optional(),
  tone: z.enum(['professional', 'educational', 'casual', 'excited', 'inspirational']).optional(),
  includeHashtags: z.boolean().optional(),
  includeCTA: z.boolean().optional(),
  includeSEO: z.boolean().optional(),
  additionalInstructions: z.string().optional(),
});

export const pdfProcessRequestSchema = z.object({
  fileId: z.string().min(1, 'File ID is required.'),
  subject: z.string().min(1, 'Subject is required.'),
  extractFormulas: z.boolean().optional(),
  ocrMode: z.boolean().optional(),
  generateNotes: z.boolean().optional(),
  generateQuiz: z.boolean().optional(),
});

export const currentAffairsRequestSchema = z.object({
  category: z.string().min(1, 'Category is required.'),
  date: z.string().optional(),
  numStories: z.preprocess((val) => Number(val), z.number().min(1).max(20).default(5)),
  language: z.string().default('en'),
  generateQuiz: z.boolean().optional(),
  generateSocialPosts: z.boolean().optional(),
});
