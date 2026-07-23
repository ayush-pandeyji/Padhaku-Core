import { z } from 'zod';
import { slugSchema, uuidSchema } from '../../validators/common.validators';

export const createPlatformSchema = z.object({
  name: z.string().min(2, { message: 'Platform name must be at least 2 characters.' }).max(100),
  slug: slugSchema,
  description: z.string().max(500).optional(),
  domainUrl: z.string().url({ message: 'Must be a valid URL string.' }).optional(),
});

export const updatePlatformSchema = z.object({
  name: z.string().min(2).max(100).optional(),
  description: z.string().max(500).optional(),
  domainUrl: z.string().url().optional(),
  isActive: z.boolean().optional(),
});

export const featureFlagItemSchema = z.object({
  flagKey: z.string().min(1, { message: 'Flag key is required.' }),
  isEnabled: z.boolean(),
  platformId: uuidSchema.optional(),
});

export const bulkFeatureFlagsSchema = z.object({
  flags: z
    .array(featureFlagItemSchema)
    .min(1, { message: 'At least one flag state must be provided.' }),
});

export const academicFilterQuerySchema = z.object({
  universityId: uuidSchema.optional(),
  collegeId: uuidSchema.optional(),
  departmentId: uuidSchema.optional(),
  branchId: uuidSchema.optional(),
  semesterId: uuidSchema.optional(),
});
