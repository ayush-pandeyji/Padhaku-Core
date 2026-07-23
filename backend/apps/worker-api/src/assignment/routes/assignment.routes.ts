import { Hono } from 'hono';
import { authGuard } from '../../auth/middleware/auth.middleware';
import { requireRole } from '../../auth/middleware/role.middleware';
import { idParamSchema } from '../../auth/validators/auth.validators';
import { validate } from '../../middleware/validation.middleware';
import type { CustomVariables, Env } from '../../types/env.types';
import { AssignmentController } from '../controllers/assignment.controller';
import { SubmissionController } from '../controllers/submission.controller';
import {
  createAssignmentSchema,
  evaluateSubmissionSchema,
  submitAssignmentSchema,
  updateAssignmentSchema,
} from '../validators/assignment.validators';

const assignment = new Hono<{ Bindings: Env; Variables: CustomVariables }>();

const asgnCtrl = new AssignmentController();
const subCtrl = new SubmissionController();

// 1. Assignment Management & Publishing Endpoints
assignment.post(
  '/',
  authGuard,
  requireRole('teacher', 'admin'),
  validate({ body: createAssignmentSchema }),
  asgnCtrl.createAssignment,
);
assignment.get('/', asgnCtrl.listAssignments);
assignment.get('/:id', validate({ param: idParamSchema }), asgnCtrl.getAssignment);
assignment.put(
  '/:id',
  authGuard,
  requireRole('teacher', 'admin'),
  validate({ param: idParamSchema, body: updateAssignmentSchema }),
  asgnCtrl.updateAssignment,
);
assignment.delete(
  '/:id',
  authGuard,
  requireRole('teacher', 'admin'),
  validate({ param: idParamSchema }),
  asgnCtrl.deleteAssignment,
);
assignment.post(
  '/:id/publish',
  authGuard,
  requireRole('teacher', 'admin'),
  validate({ param: idParamSchema }),
  asgnCtrl.publishAssignment,
);

// 2. Student Submission, Teacher Evaluation & Scorecard Endpoints
assignment.post(
  '/:id/submit',
  authGuard,
  validate({ param: idParamSchema, body: submitAssignmentSchema }),
  subCtrl.submitAssignment,
);
assignment.get(
  '/:id/submissions',
  authGuard,
  requireRole('teacher', 'admin'),
  validate({ param: idParamSchema }),
  subCtrl.listSubmissions,
);
assignment.post(
  '/:id/evaluate',
  authGuard,
  requireRole('teacher', 'admin'),
  validate({ param: idParamSchema, body: evaluateSubmissionSchema }),
  subCtrl.evaluateSubmission,
);
assignment.get('/:id/results', authGuard, validate({ param: idParamSchema }), subCtrl.getResults);

export { assignment };
