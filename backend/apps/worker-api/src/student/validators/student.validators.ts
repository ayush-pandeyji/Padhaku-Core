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

// ─── Notes Engine ────────────────────────────────────────────────────────────

export const createNoteSchema = z.object({
  title: z.string().min(1, { message: 'Note title is required.' }).max(200),
  content: z.string().min(1, { message: 'Note content is required.' }),
  contentRefId: z.string().optional(),
  contentRefType: z.enum(['note', 'question', 'lecture', 'pyq']).optional(),
  tags: z.array(z.string()).optional(),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional()
    .nullable(),
});

export const updateNoteSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  content: z.string().min(1).optional(),
  tags: z.array(z.string()).optional(),
  isPinned: z.boolean().optional(),
  isArchived: z.boolean().optional(),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .optional()
    .nullable(),
});

// ─── Daily Challenge ──────────────────────────────────────────────────────────

export const submitChallengeSchema = z.object({
  score: z.number().int().min(0),
  maxScore: z.number().int().min(1),
});

// ─── Progress Tracking ────────────────────────────────────────────────────────

export const upsertProgressSchema = z.object({
  subjectId: z.string().optional().nullable(),
  topicId: z.string().optional().nullable(),
  resourceType: z.enum(['subject', 'topic', 'chapter']),
  resourceName: z.string().min(1, { message: 'Resource name is required.' }),
  completedItems: z.number().int().min(0).optional(),
  totalItems: z.number().int().min(1).optional(),
  masteryScore: z.number().int().min(0).max(100).optional(),
});

// ─── File Library ─────────────────────────────────────────────────────────────

export const addFileToLibrarySchema = z.object({
  assetId: z.string().min(1, { message: 'Asset ID is required.' }),
  fileName: z.string().min(1, { message: 'File name is required.' }),
  fileType: z.string().optional().nullable(),
  fileSize: z.number().int().min(0).optional().nullable(),
  tags: z.array(z.string()).optional(),
  sourceType: z.enum(['download', 'upload', 'shared']).optional().nullable(),
});

// ─── Student Projects ──────────────────────────────────────────────────────────

export const createProjectSchema = z.object({
  title: z.string().min(1, { message: 'Project title is required.' }).max(200),
  description: z.string().max(2000).optional(),
  desc: z.string().max(2000).optional(),
  department: z.string().min(1, { message: 'Department is required.' }),
  github: z.string().url({ message: 'Invalid GitHub URL.' }).optional().or(z.literal('')),
  githubUrl: z.string().url({ message: 'Invalid GitHub URL.' }).optional().or(z.literal('')),
  liveUrl: z.string().url({ message: 'Invalid live URL.' }).optional().or(z.literal('')),
  tech: z.union([z.string(), z.array(z.string())]).optional(),
  techStack: z.array(z.string()).optional(),
});

