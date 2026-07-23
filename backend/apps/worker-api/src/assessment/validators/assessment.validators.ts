import { z } from 'zod';
import { uuidSchema } from '../../validators/common.validators';

export const questionTypeEnum = z.enum([
  'single_choice',
  'multiple_choice',
  'true_false',
  'fill_blank',
  'numerical',
  'subjective',
  'file_upload',
  'diagram',
  'coding',
]);

export const difficultyEnum = z.enum(['easy', 'medium', 'hard', 'expert']);

export const moduleTypeEnum = z.enum([
  'quiz',
  'mock_test',
  'daily_challenge',
  'weekly_challenge',
  'live_exam',
  'pyq',
  'assignment',
  'question_bank',
]);

export const questionOptionSchema = z.object({
  optionText: z.string().min(1, { message: 'Option text is required.' }),
  isCorrect: z.boolean(),
  explanation: z.string().optional(),
});

export const createQuestionSchema = z.object({
  questionBody: z.string().min(1, { message: 'Question statement is required.' }),
  questionType: questionTypeEnum,
  quizId: uuidSchema.optional(),
  subjectId: uuidSchema.optional(),
  topicId: uuidSchema.optional(),
  difficulty: difficultyEnum.optional(),
  marks: z.number().int().positive().optional(),
  negativeMarks: z.number().int().nonnegative().optional(),
  solutionExplanation: z.string().optional(),
  options: z.array(questionOptionSchema).optional(),
});

export const updateQuestionSchema = createQuestionSchema.partial();

export const createQuizSchema = z.object({
  title: z.string().min(2, { message: 'Quiz title must be at least 2 characters.' }),
  description: z.string().optional(),
  moduleType: moduleTypeEnum.optional(),
  subjectId: uuidSchema.optional(),
  durationMinutes: z.number().int().positive().optional(),
  totalMarks: z.number().int().positive().optional(),
  passMarks: z.number().int().positive().optional(),
  shuffleQuestions: z.boolean().optional(),
  showInstantResults: z.boolean().optional(),
});

export const autoSaveResponseSchema = z.object({
  attemptId: uuidSchema,
  questionId: uuidSchema,
  userResponse: z.string().optional().nullable(),
  isBookmarked: z.boolean().optional(),
  isMarkedForReview: z.boolean().optional(),
  timeSpentSeconds: z.number().int().nonnegative().optional(),
});

export const startAttemptSchema = z.object({
  quizId: uuidSchema,
});
