import { z } from 'zod';
import { uuidSchema } from '../../validators/common.validators';

export const assignmentTypeEnum = z.enum([
  'mcq',
  'subjective',
  'mixed',
  'file_upload',
  'programming',
  'ai_generated',
]);

export const rubricCriteriaSchema = z.object({
  criteriaName: z.string().min(1, { message: 'Criteria name is required.' }),
  maxPoints: z.number().int().positive({ message: 'Max points must be positive.' }),
  description: z.string().optional(),
});

export const createAssignmentSchema = z.object({
  title: z.string().min(2, { message: 'Assignment title must be at least 2 characters.' }),
  description: z.string().optional(),
  assignmentType: assignmentTypeEnum.optional(),
  subjectId: uuidSchema.optional(),
  dueAt: z.string().min(1, { message: 'Submission due date ISO timestamp is required.' }),
  availableFrom: z.string().optional(),
  maxMarks: z.number().int().positive().optional(),
  passMarks: z.number().int().positive().optional(),
  allowLateSubmission: z.boolean().optional(),
  latePenaltyPercentage: z.number().int().min(0).max(100).optional(),
  rubrics: z.array(rubricCriteriaSchema).optional(),
});

export const updateAssignmentSchema = createAssignmentSchema.partial();

export const submitAssignmentSchema = z.object({
  submissionText: z.string().optional(),
  attachmentAssetId: uuidSchema.optional(),
  studentFeedback: z.string().optional(),
});

export const rubricScoreInputSchema = z.object({
  rubricId: uuidSchema,
  pointsAwarded: z.number().int().min(0),
  comments: z.string().optional(),
});

export const evaluateSubmissionSchema = z.object({
  submissionId: uuidSchema,
  score: z.number().int().min(0, { message: 'Score cannot be negative.' }),
  teacherFeedback: z.string().optional(),
  rubricScores: z.array(rubricScoreInputSchema).optional(),
});
