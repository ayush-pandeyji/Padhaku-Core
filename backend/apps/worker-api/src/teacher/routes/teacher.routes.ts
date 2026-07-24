import { Hono } from 'hono';
import { authGuard } from '../../auth/middleware/auth.middleware';
import { requireRole } from '../../auth/middleware/role.middleware';
import { idParamSchema } from '../../auth/validators/auth.validators';
import { validate } from '../../middleware/validation.middleware';
import type { CustomVariables, Env } from '../../types/env.types';
import { TeacherController } from '../controllers/teacher.controller';
import {
  aiGenerateNotesSchema,
  aiGenerateQuestionsSchema,
  createCalendarEventSchema,
  createClassMappingSchema,
  createCommunicationSchema,
  createFileSchema,
  createNoteSchema,
  evaluateSubmissionSchema,
  generateQuestionPaperSchema,
  updateNoteSchema,
  updateTeacherProfileSchema,
  updateTeacherSettingsSchema,
  aiGenerateStudioSchema,
} from '../validators/teacher.validators';
import { workspaceHtml } from '../templates/workspace.template';

// Create Teacher Sub-Router
const teacher = new Hono<{ Bindings: Env; Variables: CustomVariables }>();
const ctrl = new TeacherController();

// All teacher routes are protected by authGuard and require the teacher/admin role
teacher.use('*', authGuard);
teacher.use('*', requireRole('teacher', 'admin'));

// ─────────────────────────────────────────────────────────────────────────────
// 1. Teacher Profile & Settings
// ─────────────────────────────────────────────────────────────────────────────
teacher.get('/profile', ctrl.getProfile);
teacher.put('/profile', validate({ body: updateTeacherProfileSchema }), ctrl.updateProfile);
teacher.get('/settings', ctrl.getSettings);
teacher.put('/settings', validate({ body: updateTeacherSettingsSchema }), ctrl.updateSettings);

// ─────────────────────────────────────────────────────────────────────────────
// 2. Academic & Class Management
// ─────────────────────────────────────────────────────────────────────────────
teacher.get('/classes', ctrl.listClasses);
teacher.post('/classes', validate({ body: createClassMappingSchema }), ctrl.addClassMapping);
teacher.delete('/classes/:id', ctrl.removeClassMapping);

// ─────────────────────────────────────────────────────────────────────────────
// 3. Student Management
// ─────────────────────────────────────────────────────────────────────────────
teacher.get('/students', ctrl.listStudents);
teacher.get('/students/:id', ctrl.getStudentDetail);

// ─────────────────────────────────────────────────────────────────────────────
// 4. Notes Management
// ─────────────────────────────────────────────────────────────────────────────
teacher.get('/notes', ctrl.listNotes);
teacher.post('/notes', validate({ body: createNoteSchema }), ctrl.createNote);
teacher.get('/notes/:id', ctrl.getNote);
teacher.put('/notes/:id', validate({ body: updateNoteSchema }), ctrl.updateNote);
teacher.post('/notes/:id/publish', ctrl.publishNote);
teacher.delete('/notes/:id', ctrl.deleteNote);

// ─────────────────────────────────────────────────────────────────────────────
// 5. Assignment Management & Grading
// ─────────────────────────────────────────────────────────────────────────────
teacher.get('/assignments', ctrl.listAssignments);
teacher.post('/assignments', ctrl.createAssignment);
teacher.get('/assignments/:id', ctrl.getAssignment);
teacher.put('/assignments/:id', ctrl.updateAssignment);
teacher.post('/assignments/:id/publish', ctrl.publishAssignment);
teacher.delete('/assignments/:id', ctrl.deleteAssignment);
teacher.get('/assignments/:id/submissions', ctrl.listSubmissions);
teacher.get('/submissions/:id', ctrl.getSubmission);
teacher.post(
  '/submissions/:id/evaluate',
  validate({ body: evaluateSubmissionSchema }),
  ctrl.evaluateSubmission,
);

// ─────────────────────────────────────────────────────────────────────────────
// 6. Assessment Management
// ─────────────────────────────────────────────────────────────────────────────
teacher.get('/quizzes', ctrl.listQuizzes);
teacher.post('/quizzes', ctrl.createQuiz);
teacher.get('/quizzes/:id', ctrl.getQuiz);
teacher.put('/quizzes/:id', ctrl.updateQuiz);
teacher.delete('/quizzes/:id', ctrl.deleteQuiz);
teacher.get('/quizzes/:id/attempts', ctrl.listAttempts);

// ─────────────────────────────────────────────────────────────────────────────
// 7. Question Bank
// ─────────────────────────────────────────────────────────────────────────────
teacher.get('/questions', ctrl.listQuestions);
teacher.post('/questions', ctrl.createQuestion);
teacher.get('/questions/:id', ctrl.getQuestion);
teacher.put('/questions/:id', ctrl.updateQuestion);
teacher.delete('/questions/:id', ctrl.deleteQuestion);

// ─────────────────────────────────────────────────────────────────────────────
// 8. AI Review Queue
// ─────────────────────────────────────────────────────────────────────────────
teacher.get('/review-queue', ctrl.listReviewQueue);
teacher.post('/review-queue/:id/approve', ctrl.approveReviewItem);
teacher.post('/review-queue/:id/reject', ctrl.rejectReviewItem);

// ─────────────────────────────────────────────────────────────────────────────
// 9. Analytics & Reports
// ─────────────────────────────────────────────────────────────────────────────
teacher.get('/analytics', ctrl.getAnalytics);
teacher.get('/reports', ctrl.generateReport);

// ─────────────────────────────────────────────────────────────────────────────
// 10. Dashboard & Communication
// ─────────────────────────────────────────────────────────────────────────────
teacher.get('/dashboard', ctrl.getDashboardSummary);
teacher.get('/communications', ctrl.listCommunications);
teacher.post(
  '/communications',
  validate({ body: createCommunicationSchema }),
  ctrl.createCommunication,
);

// ─────────────────────────────────────────────────────────────────────────────
// 11. Question Paper Generator (Architecture Ready)
// ─────────────────────────────────────────────────────────────────────────────
teacher.post(
  '/question-paper/generate',
  validate({ body: generateQuestionPaperSchema }),
  ctrl.generateQuestionPaper,
);

// ─────────────────────────────────────────────────────────────────────────────
// 12. Additional Completeness Features (Subjects, Files, Calendar, Notifications, AI)
// ─────────────────────────────────────────────────────────────────────────────
teacher.get('/subjects', ctrl.listSubjects);

teacher.get('/calendar', ctrl.listCalendarEvents);
teacher.post('/calendar', validate({ body: createCalendarEventSchema }), ctrl.createCalendarEvent);
teacher.delete('/calendar/:id', ctrl.deleteCalendarEvent);

teacher.get('/files', ctrl.listFiles);
teacher.post('/files', validate({ body: createFileSchema }), ctrl.createFile);
teacher.delete('/files/:id', ctrl.deleteFile);

teacher.get('/notifications', ctrl.listNotifications);
teacher.post('/notifications/:id/read', ctrl.markNotificationRead);

teacher.post(
  '/ai/generate-questions',
  validate({ body: aiGenerateQuestionsSchema }),
  ctrl.generateAIQuestions,
);
teacher.post('/ai/generate-notes', validate({ body: aiGenerateNotesSchema }), ctrl.generateAINotes);
teacher.post(
  '/ai/generate-studio',
  validate({ body: aiGenerateStudioSchema }),
  ctrl.generateAIStudioContent,
);
teacher.get('/workspace', (c) => c.html(workspaceHtml));

export { teacher };
