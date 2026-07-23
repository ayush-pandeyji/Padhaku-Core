import { z } from 'zod';
import { uuidSchema } from '../../validators/common.validators';

export const contentTypeEnum = z.enum([
  'note',
  'assignment',
  'quiz',
  'question_bank',
  'dpp',
  'current_affairs',
  'magazine',
  'pyq',
  'announcement',
  'study_resource',
]);

export const contentStatusEnum = z.enum(['draft', 'in_review', 'published', 'archived']);

export const createContentSchema = z.object({
  title: z
    .string()
    .min(2, { message: 'Title must be at least 2 characters long.' })
    .max(200, { message: 'Title must not exceed 200 characters.' }),
  contentType: contentTypeEnum,
  summary: z.string().max(1000).optional(),
  body: z.string().optional(),
  platformId: uuidSchema.optional(),
  subjectId: uuidSchema.optional(),
  branchId: uuidSchema.optional(),
  tags: z.array(z.string()).optional(),
  searchMetadata: z.record(z.unknown()).optional(),
  aiMetadata: z.record(z.unknown()).optional(),
  scheduledAt: z
    .string()
    .datetime({ message: 'Must be a valid ISO 8601 timestamp string.' })
    .optional(),
});

export const updateContentSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  summary: z.string().max(1000).optional(),
  body: z.string().optional(),
  tags: z.array(z.string()).optional(),
  searchMetadata: z.record(z.unknown()).optional(),
  aiMetadata: z.record(z.unknown()).optional(),
});

export const contentQuerySchema = z.object({
  contentType: contentTypeEnum.optional(),
  status: contentStatusEnum.optional(),
  subjectId: uuidSchema.optional(),
  platformId: uuidSchema.optional(),
  branchId: uuidSchema.optional(),
  tag: z.string().optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
});

export const searchQuerySchema = z.object({
  q: z.string().min(1, { message: 'Search query keyword string is required.' }),
  contentType: contentTypeEnum.optional(),
  status: contentStatusEnum.optional(),
  page: z.coerce.number().int().positive().optional().default(1),
  limit: z.coerce.number().int().positive().max(100).optional().default(10),
});
