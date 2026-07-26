import { Hono } from 'hono';
import { authGuard } from '../../auth/middleware/auth.middleware';
import { requireRole } from '../../auth/middleware/role.middleware';
import { idParamSchema } from '../../auth/validators/auth.validators';
import { validate } from '../../middleware/validation.middleware';
import type { CustomVariables, Env } from '../../types/env.types';
import { AttemptController } from '../controllers/attempt.controller';
import { QuestionController } from '../controllers/question.controller';
import { QuizController } from '../controllers/quiz.controller';
import {
  autoSaveResponseSchema,
  createQuestionSchema,
  createQuizSchema,
  startAttemptSchema,
  updateQuestionSchema,
} from '../validators/assessment.validators';

const assessment = new Hono<{ Bindings: Env; Variables: CustomVariables }>();

const questionCtrl = new QuestionController();
const quizCtrl = new QuizController();
const attemptCtrl = new AttemptController();

// 1. Question Bank & Revision Endpoints
assessment.post(
  '/questions',
  authGuard,
  requireRole('teacher', 'admin'),
  validate({ body: createQuestionSchema }),
  questionCtrl.createQuestion,
);
assessment.get('/questions', questionCtrl.listQuestions);
assessment.get('/questions/:id', validate({ param: idParamSchema }), questionCtrl.getQuestion);
assessment.put(
  '/questions/:id',
  authGuard,
  requireRole('teacher', 'admin'),
  validate({ param: idParamSchema, body: updateQuestionSchema }),
  questionCtrl.updateQuestion,
);
assessment.delete(
  '/questions/:id',
  authGuard,
  requireRole('teacher', 'admin'),
  validate({ param: idParamSchema }),
  questionCtrl.deleteQuestion,
);

// 2. Question Bank Import & Export
assessment.post(
  '/question-bank/import',
  authGuard,
  requireRole('admin'),
  questionCtrl.importQuestions,
);
assessment.post(
  '/question-bank/export',
  authGuard,
  requireRole('admin'),
  questionCtrl.exportQuestions,
);

// 3. Quiz & Mock Test Manifest Endpoints
assessment.post(
  '/quizzes',
  authGuard,
  requireRole('teacher', 'admin'),
  validate({ body: createQuizSchema }),
  quizCtrl.createQuiz,
);
assessment.get('/quizzes', quizCtrl.listQuizzes);
assessment.get('/quizzes/:id', authGuard, validate({ param: idParamSchema }), quizCtrl.getQuiz);
assessment.post('/daily-challenge', authGuard, quizCtrl.getDailyChallenge);
assessment.post('/mock-test', authGuard, requireRole('teacher', 'admin'), quizCtrl.createMockTest);

// 4. Attempt Session & Response Auto-Save Endpoints
assessment.post(
  '/attempts',
  authGuard,
  validate({ body: startAttemptSchema }),
  attemptCtrl.startAttempt,
);
assessment.post(
  '/attempts/autosave',
  authGuard,
  validate({ body: autoSaveResponseSchema }),
  attemptCtrl.autoSave,
);
assessment.post('/attempts/submit', authGuard, attemptCtrl.submitAttempt);
assessment.get('/attempts', authGuard, attemptCtrl.getResults);
assessment.get('/results', authGuard, attemptCtrl.getResults);

export { assessment };
