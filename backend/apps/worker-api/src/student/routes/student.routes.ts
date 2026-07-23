import { Hono } from 'hono';
import { authGuard } from '../../auth/middleware/auth.middleware';
import { validate } from '../../middleware/validation.middleware';
import type { CustomVariables, Env } from '../../types/env.types';
import { DashboardController } from '../controllers/dashboard.controller';
import { PlannerController } from '../controllers/planner.controller';
import { StudentProfileController } from '../controllers/student-profile.controller';
import {
  createPlannerGoalSchema,
  toggleBookmarkSchema,
  updateAcademicProfileSchema,
  updateSettingsSchema,
  updateStudentProfileSchema,
} from '../validators/student.validators';

const student = new Hono<{ Bindings: Env; Variables: CustomVariables }>();

const profileCtrl = new StudentProfileController();
const dashboardCtrl = new DashboardController();
const plannerCtrl = new PlannerController();

// 1. Student Profile & Academic Management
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

// 2. Student Settings
student.get('/settings', authGuard, profileCtrl.getSettings);
student.put(
  '/settings',
  authGuard,
  validate({ body: updateSettingsSchema }),
  profileCtrl.updateSettings,
);

// 3. Dashboard, Study Library & Universal Search
student.get('/dashboard', authGuard, dashboardCtrl.getDashboard);
student.get('/library', authGuard, dashboardCtrl.getLibrary);
student.get('/search', dashboardCtrl.searchUniversal);

// 4. Study Planner, Calendar & Bookmarks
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

// 5. Gamification, Certificates & Analytics
student.get('/gamification', authGuard, plannerCtrl.getGamification);
student.get('/certificates', authGuard, plannerCtrl.getCertificates);
student.get('/analytics', authGuard, dashboardCtrl.getDashboard);

// 6. Activity Timeline, Downloads & AI Assistant Interface Contracts
student.get('/activity-timeline', authGuard, dashboardCtrl.getActivityTimeline);
student.get('/downloads', authGuard, dashboardCtrl.getDownloads);
student.post('/ai-assistant/doubt', authGuard, plannerCtrl.askAIDoubt);

export { student };
