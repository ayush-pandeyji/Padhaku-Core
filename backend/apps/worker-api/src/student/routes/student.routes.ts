import { Hono } from 'hono';
import { authGuard } from '../../auth/middleware/auth.middleware';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { validate } from '../../middleware/validation.middleware';
import type { CustomVariables, Env } from '../../types/env.types';
import { sendSuccess } from '../../utils/response.utils';
import { ChallengeController } from '../controllers/challenge.controller';
import { DashboardController } from '../controllers/dashboard.controller';
import { FileLibraryController } from '../controllers/file-library.controller';
import { NotesController } from '../controllers/notes.controller';
import { PlannerController } from '../controllers/planner.controller';
import { ProgressController } from '../controllers/progress.controller';
import { ProjectController } from '../controllers/project.controller';
import { StudentProfileController } from '../controllers/student-profile.controller';
import { ActivityRepository } from '../repositories/activity.repository';
import {
  addFileToLibrarySchema,
  createNoteSchema,
  createPlannerGoalSchema,
  createProjectSchema,
  submitChallengeSchema,
  toggleBookmarkSchema,
  updateAcademicProfileSchema,
  updateNoteSchema,
  updateSettingsSchema,
  updateStudentProfileSchema,
  upsertProgressSchema,
} from '../validators/student.validators';
import { workspaceHtml } from '../templates/workspace.template';

const student = new Hono<{ Bindings: Env; Variables: CustomVariables }>();

const profileCtrl = new StudentProfileController();
const dashboardCtrl = new DashboardController();
const plannerCtrl = new PlannerController();
const notesCtrl = new NotesController();
const challengeCtrl = new ChallengeController();
const progressCtrl = new ProgressController();
const fileLibraryCtrl = new FileLibraryController();
const projectCtrl = new ProjectController();

// ─────────────────────────────────────────────────────────────────────────────
// 1. Student Profile & Academic
// ─────────────────────────────────────────────────────────────────────────────
student.get('/profile', authGuard, profileCtrl.getProfile);
student.put(
  '/profile',
  authGuard,
  validate({ body: updateStudentProfileSchema }),
  profileCtrl.updateProfile,
);
student.get('/academic', authGuard, profileCtrl.getAcademic);
student.put(
  '/academic',
  authGuard,
  validate({ body: updateAcademicProfileSchema }),
  profileCtrl.updateAcademic,
);

// ─────────────────────────────────────────────────────────────────────────────
// 2. Student Settings
// ─────────────────────────────────────────────────────────────────────────────
student.get('/settings', authGuard, profileCtrl.getSettings);
student.put(
  '/settings',
  authGuard,
  validate({ body: updateSettingsSchema }),
  profileCtrl.updateSettings,
);

// ─────────────────────────────────────────────────────────────────────────────
// 3. Learning Dashboard, Study Library & Universal Search
// ─────────────────────────────────────────────────────────────────────────────
student.get('/dashboard', authGuard, dashboardCtrl.getDashboard);
student.get('/library', authGuard, dashboardCtrl.getLibrary);
student.get('/search', dashboardCtrl.searchUniversal);
student.get('/workspace', (c) => c.html(workspaceHtml));

// ─────────────────────────────────────────────────────────────────────────────
// 4. Notes Engine
// ─────────────────────────────────────────────────────────────────────────────
student.get('/notes', authGuard, notesCtrl.listNotes);
student.post('/notes', authGuard, validate({ body: createNoteSchema }), notesCtrl.createNote);
student.get('/notes/:id', authGuard, notesCtrl.getNote);
student.put('/notes/:id', authGuard, validate({ body: updateNoteSchema }), notesCtrl.updateNote);
student.delete('/notes/:id', authGuard, notesCtrl.deleteNote);

// ─────────────────────────────────────────────────────────────────────────────
// 5. Study Planner, Calendar & Bookmarks
// ─────────────────────────────────────────────────────────────────────────────
student.get('/planner', authGuard, plannerCtrl.getGoals);
student.post(
  '/planner',
  authGuard,
  validate({ body: createPlannerGoalSchema }),
  plannerCtrl.createGoal,
);
student.get('/calendar', authGuard, plannerCtrl.getCalendar);
student.get('/bookmarks', authGuard, plannerCtrl.getBookmarks);
student.post(
  '/bookmarks',
  authGuard,
  validate({ body: toggleBookmarkSchema }),
  plannerCtrl.toggleBookmark,
);

// ─────────────────────────────────────────────────────────────────────────────
// 6. Daily Challenge
// ─────────────────────────────────────────────────────────────────────────────
student.get('/daily-challenge', authGuard, challengeCtrl.getToday);
student.post('/daily-challenge/start', authGuard, challengeCtrl.startChallenge);
student.post(
  '/daily-challenge/submit',
  authGuard,
  validate({ body: submitChallengeSchema }),
  challengeCtrl.submitChallenge,
);
student.get('/daily-challenge/history', authGuard, challengeCtrl.getHistory);
student.get('/daily-challenge/streak', authGuard, challengeCtrl.getStreak);

// ─────────────────────────────────────────────────────────────────────────────
// 7. Progress Tracking & Performance Analytics
// ─────────────────────────────────────────────────────────────────────────────
student.get('/progress', authGuard, progressCtrl.listProgress);
student.post(
  '/progress',
  authGuard,
  validate({ body: upsertProgressSchema }),
  progressCtrl.upsertProgress,
);
student.get('/analytics', authGuard, progressCtrl.getAnalytics);

// ─────────────────────────────────────────────────────────────────────────────
// 8. XP & Gamification
// ─────────────────────────────────────────────────────────────────────────────
student.get('/gamification', authGuard, plannerCtrl.getGamification);

// ─────────────────────────────────────────────────────────────────────────────
// 9. Certificates
// ─────────────────────────────────────────────────────────────────────────────
student.get('/certificates', authGuard, plannerCtrl.getCertificates);

// ─────────────────────────────────────────────────────────────────────────────
// 10. Notifications
// ─────────────────────────────────────────────────────────────────────────────
// Notifications use ActivityRepository (listNotifications is surfaced via dashboard feed)
// Dedicated endpoint:
student.get('/notifications', authGuard, async (c) => {
  const principal = c.get('principal') as AuthPrincipal | undefined;
  if (!principal) throw new Error('Authentication required.');
  const repo = new ActivityRepository(c.env.DB);
  const items = await repo.listNotifications(principal.userId);
  return sendSuccess(c, { notifications: items, total: items.length }, 200);
});

// ─────────────────────────────────────────────────────────────────────────────
// 11. File Library
// ─────────────────────────────────────────────────────────────────────────────
student.get('/file-library', authGuard, fileLibraryCtrl.listFiles);
student.post(
  '/file-library',
  authGuard,
  validate({ body: addFileToLibrarySchema }),
  fileLibraryCtrl.addFile,
);
student.post('/file-library/:id/favorite', authGuard, fileLibraryCtrl.toggleFavorite);
student.post('/file-library/:id/pin', authGuard, fileLibraryCtrl.togglePin);
student.delete('/file-library/:id', authGuard, fileLibraryCtrl.removeFile);

// ─────────────────────────────────────────────────────────────────────────────
// 12. Downloads
// ─────────────────────────────────────────────────────────────────────────────
student.get('/downloads', authGuard, dashboardCtrl.getDownloads);

// ─────────────────────────────────────────────────────────────────────────────
// 13. AI Assistant Interface Contracts
// ─────────────────────────────────────────────────────────────────────────────
student.post('/ai-assistant/doubt', authGuard, plannerCtrl.askAIDoubt);

// ─────────────────────────────────────────────────────────────────────────────
// 14. Activity Timeline
// ─────────────────────────────────────────────────────────────────────────────
student.get('/activity-timeline', authGuard, dashboardCtrl.getActivityTimeline);

// ─────────────────────────────────────────────────────────────────────────────
// 15. Student Projects Showcase
// ─────────────────────────────────────────────────────────────────────────────
// Public listing (approved); ?admin=true returns all statuses for admin role
student.get('/projects', projectCtrl.listProjects);
// Submit a new project for review
student.post('/projects', authGuard, validate({ body: createProjectSchema }), projectCtrl.createProject);
// Toggle upvote (authenticated)
student.post('/projects/:id/upvote', authGuard, projectCtrl.upvoteProject);
// Admin: approve or reject a submitted project
student.patch('/projects/:id/status', authGuard, projectCtrl.updateStatus);

export { student };
