import { z } from 'zod';

export const updateTeacherProfileSchema = z.object({
  institutionName: z.string().max(150).optional(),
  qualification: z.string().max(100).optional(),
  bio: z.string().max(500).optional(),
  isPublic: z.boolean().optional(),
});

export const updateTeacherSettingsSchema = z.object({
  theme: z.string().min(1).max(20).optional(),
  language: z.string().min(2).max(10).optional(),
  notificationEmail: z.boolean().optional(),
  notificationPush: z.boolean().optional(),
});

export const createClassMappingSchema = z.object({
  collegeId: z.string().uuid().optional(),
  departmentId: z.string().uuid().optional(),
  branchId: z.string().uuid().optional(),
  semesterId: z.string().uuid().optional(),
  subjectId: z.string().uuid(),
  batchYear: z.number().int().min(2020).max(2100),
});

export const createNoteSchema = z.object({
  title: z.string().min(2).max(200),
  slug: z
    .string()
    .min(2)
    .max(250)
    .regex(/^[a-z0-9-]+$/, 'Slug must be lowercase kebab-case'),
  subjectId: z.string().uuid(),
  topicId: z.string().uuid().optional(),
  contentMarkdown: z.string().min(1),
  estimatedReadMinutes: z.number().int().min(1).max(180).optional(),
  productId: z.enum(['PORTAL', 'JUNIORS', 'COMPETITIVE', 'GOVT']).optional(),
  status: z.enum(['draft', 'in_review', 'published', 'archived']).optional(),
});

export const updateNoteSchema = createNoteSchema.partial();

export const createCommunicationSchema = z.object({
  classId: z.string().uuid().optional(),
  title: z.string().min(2).max(200),
  content: z.string().min(1),
  communicationType: z.enum(['announcement', 'message', 'alert']),
});

export const evaluateSubmissionSchema = z.object({
  score: z.number().int().min(0),
  teacherFeedback: z.string().max(1000).optional(),
  rubricScores: z
    .array(
      z.object({
        rubricId: z.string().uuid(),
        pointsAwarded: z.number().int().min(0),
        comments: z.string().optional(),
      }),
    )
    .optional(),
});

export const generateQuestionPaperSchema = z.object({
  subjectId: z.string().uuid(),
  topicIds: z.array(z.string().uuid()).min(1),
  totalMarks: z.number().int().min(1).max(200),
  difficultyDistribution: z
    .object({
      easy: z.number().int().min(0).max(100),
      medium: z.number().int().min(0).max(100),
      hard: z.number().int().min(0).max(100),
    })
    .refine((data) => data.easy + data.medium + data.hard === 100, {
      message: 'Difficulty percentages must sum to 100%',
    }),
  questionTypes: z.array(z.string()).min(1),
});

export const createCalendarEventSchema = z.object({
  classId: z.string().uuid().optional(),
  title: z.string().min(2).max(200),
  description: z.string().max(1000).optional(),
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  eventType: z.enum(['lecture', 'exam', 'meeting', 'other']),
});

export const createFileSchema = z.object({
  fileName: z.string().min(1).max(250),
  filePath: z.string().min(1),
  fileSize: z.number().int().min(1),
  mimeType: z.string().min(1),
});

export const aiGenerateQuestionsSchema = z.object({
  subjectId: z.string().uuid(),
  topicId: z.string().uuid().optional(),
  prompt: z.string().min(5).max(1000).optional(),
  count: z.number().int().min(1).max(20).optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
});

export const aiGenerateNotesSchema = z.object({
  subjectId: z.string().uuid(),
  topicId: z.string().uuid().optional(),
  prompt: z.string().min(5).max(1000).optional(),
});

export const aiGenerateStudioSchema = z.object({
  format: z.string().min(1),
  subject: z.string().min(1),
  promptText: z.string().optional(),
});
