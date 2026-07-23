import { z } from 'zod';
import { uuidSchema } from '../../validators/common.validators';

export const updateStudentProfileSchema = z.object({
  phoneNumber: z.string().optional(),
  avatarAssetId: uuidSchema.optional(),
  bio: z.string().max(500).optional(),
  languages: z.array(z.string()).optional(),
  preferredTheme: z.enum(['light', 'dark', 'system']).optional(),
  emergencyContact: z.record(z.string()).optional(),
  socialLinks: z.record(z.string()).optional(),
});

export const updateAcademicProfileSchema = z.object({
  platformId: uuidSchema.optional(),
  universityId: uuidSchema.optional(),
  collegeId: uuidSchema.optional(),
  departmentId: uuidSchema.optional(),
  branchId: uuidSchema.optional(),
  semesterId: uuidSchema.optional(),
  batchYear: z.number().int().optional(),
  enrollmentNumber: z.string().optional(),
  graduationYear: z.number().int().optional(),
  academicStatus: z.enum(['active', 'graduated', 'paused']).optional(),
});

export const createPlannerGoalSchema = z.object({
  title: z.string().min(1, { message: 'Goal title is required.' }),
  description: z.string().optional(),
  planType: z.enum(['daily', 'weekly', 'monthly', 'exam_countdown']).optional(),
  targetDate: z.string().min(1, { message: 'Target date ISO timestamp is required.' }),
  reminderAt: z.string().optional(),
});

export const toggleBookmarkSchema = z.object({
  resourceType: z.enum(['note', 'question', 'assignment', 'current_affairs', 'magazine', 'video']),
  resourceId: z.string().min(1, { message: 'Resource ID is required.' }),
});

export const updateSettingsSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).optional(),
  language: z.string().optional(),
  notificationEmail: z.boolean().optional(),
  notificationPush: z.boolean().optional(),
  privacyShowRank: z.boolean().optional(),
});
