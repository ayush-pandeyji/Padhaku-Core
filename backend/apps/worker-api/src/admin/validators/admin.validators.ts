// src/admin/validators/admin.validators.ts
import { z } from 'zod';

export const updateAISettingsSchema = z.object({
  primaryProvider: z.string().min(1),
  modelName: z.string().min(1),
  temperature: z.number().min(0).max(1).optional(),
  tokenLimit: z.number().int().positive().optional(),
});

export const runWorkflowSchema = z.object({
  trigger: z.string().min(1),
  condition: z.string().optional(),
  action: z.string().min(1),
});

export const moderateContentSchema = z.object({
  status: z.enum(['approved', 'rejected', 'archived']),
  comments: z.string().optional(),
});
