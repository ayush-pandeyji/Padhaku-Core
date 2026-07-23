export interface StudentProfileEntity {
  id: string;
  userId: string;
  phoneNumber?: string | null;
  avatarAssetId?: string | null;
  bio?: string | null;
  languages?: string[];
  preferredTheme: string;
  emergencyContact?: Record<string, string> | null;
  socialLinks?: Record<string, string> | null;
  profileCompletionPercentage: number;
  createdAt: string;
  updatedAt: string;
}

export interface AcademicProfileEntity {
  id: string;
  userId: string;
  platformId?: string | null;
  universityId?: string | null;
  collegeId?: string | null;
  departmentId?: string | null;
  branchId?: string | null;
  semesterId?: string | null;
  batchYear?: number | null;
  enrollmentNumber?: string | null;
  graduationYear?: number | null;
  academicStatus: 'active' | 'graduated' | 'paused';
  createdAt: string;
  updatedAt: string;
}

export interface BookmarkEntity {
  id: string;
  studentId: string;
  resourceType: 'note' | 'question' | 'assignment' | 'current_affairs' | 'magazine' | 'video';
  resourceId: string;
  createdAt: string;
}

export interface PlannerGoalEntity {
  id: string;
  studentId: string;
  title: string;
  description?: string | null;
  planType: 'daily' | 'weekly' | 'monthly' | 'exam_countdown';
  targetDate: string;
  isCompleted: boolean;
  reminderAt?: string | null;
  createdAt: string;
}

export interface GamificationEntity {
  studentId: string;
  xpPoints: number;
  coins: number;
  level: number;
  streakCount: number;
  lastActiveDate?: string | null;
  badges?: string[];
  achievements?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CertificateEntity {
  id: string;
  studentId: string;
  certificateType: 'quiz_completion' | 'course_completion' | 'challenge_win' | 'participation';
  title: string;
  issuer: string;
  verificationCode: string;
  issuedAt: string;
}

export interface StudentNotificationEntity {
  id: string;
  studentId: string;
  title: string;
  message: string;
  notificationType:
    | 'assignment'
    | 'quiz'
    | 'result'
    | 'reminder'
    | 'achievement'
    | 'announcement'
    | 'system';
  isRead: boolean;
  createdAt: string;
}

export interface ActivityLogEntity {
  id: string;
  studentId: string;
  actionType:
    | 'quiz_attempt'
    | 'assignment_submission'
    | 'download'
    | 'bookmark'
    | 'achievement'
    | 'login'
    | 'profile_update';
  metadata?: Record<string, unknown> | null;
  createdAt: string;
}

export interface StudentSettingsEntity {
  studentId: string;
  theme: string;
  language: string;
  notificationEmail: boolean;
  notificationPush: boolean;
  privacyShowRank: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudentDownloadEntity {
  id: string;
  studentId: string;
  assetId: string;
  fileName: string;
  fileSize: number;
  downloadedAt: string;
}

export interface DashboardFeed {
  profile: StudentProfileEntity | null;
  academic: AcademicProfileEntity | null;
  gamification: GamificationEntity | null;
  upcomingAssignmentsCount: number;
  pendingQuizzesCount: number;
  todayTasks: PlannerGoalEntity[];
  unreadNotificationsCount: number;
  leaderboardRank: number;
}

// AI Assistant Interface Contracts (Future-Ready Contracts)
export interface AskDoubtInput {
  questionText: string;
  contextSubjectId?: string;
  attachmentAssetId?: string;
}

export interface AskDoubtOutput {
  answerText: string;
  confidenceScore: number;
  suggestedResources: string[];
}

export interface QuestionExplanationOutput {
  questionId: string;
  stepByStepExplanation: string[];
  keyConceptSummary: string;
}

// ─── Notes Engine ────────────────────────────────────────────────────────────

export interface StudentNoteEntity {
  id: string;
  studentId: string;
  title: string;
  content: string;
  contentRefId?: string | null;
  contentRefType?: 'note' | 'question' | 'lecture' | 'pyq' | null;
  tags?: string[];
  isPinned: boolean;
  isArchived: boolean;
  color?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Daily Challenge ─────────────────────────────────────────────────────────

export interface DailyChallengeEntity {
  id: string;
  studentId: string;
  challengeDate: string;
  challengeRefId?: string | null;
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  score?: number | null;
  maxScore?: number | null;
  xpEarned: number;
  coinsEarned: number;
  startedAt?: string | null;
  completedAt?: string | null;
  createdAt: string;
}

// ─── Progress Tracking ────────────────────────────────────────────────────────

export interface StudentProgressEntity {
  id: string;
  studentId: string;
  subjectId?: string | null;
  topicId?: string | null;
  resourceType: 'subject' | 'topic' | 'chapter';
  resourceName: string;
  completedItems: number;
  totalItems: number;
  masteryScore: number; // 0–100
  lastStudiedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyticsSummary {
  totalXp: number;
  level: number;
  streakCount: number;
  overallAccuracy: number; // 0–100 %
  totalStudyMinutes: number;
  strongTopics: StudentProgressEntity[];
  weakTopics: StudentProgressEntity[];
  recentProgress: StudentProgressEntity[];
  dailyChallengeStreak: number;
}

// ─── File Library ─────────────────────────────────────────────────────────────

export interface FileLibraryEntity {
  id: string;
  studentId: string;
  assetId: string;
  fileName: string;
  fileType?: string | null;
  fileSize?: number | null;
  tags?: string[];
  isPinned: boolean;
  isFavorite: boolean;
  sourceType?: 'download' | 'upload' | 'shared' | null;
  addedAt: string;
}
