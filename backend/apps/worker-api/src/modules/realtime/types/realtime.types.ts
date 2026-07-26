// src/modules/realtime/types/realtime.types.ts

export interface QuizRoom {
  id: string;
  roomCode: string;
  hostId: string;
  quizId?: string;
  status: 'waiting' | 'active' | 'completed';
  currentQuestionIndex: number;
  timerSeconds: number;
  createdAt: string;
  updatedAt: string;
}

export interface RoomParticipant {
  id: string;
  roomId: string;
  studentId: string;
  score: number;
  rank: number;
  joinedAt: string;
}

export interface StudentGamificationProfile {
  id: string;
  studentId: string;
  xp: number;
  coins: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  title: string;
  updatedAt: string;
}

export interface StudentAchievement {
  id: string;
  studentId: string;
  title: string;
  description?: string;
  xpReward: number;
  unlockedAt: string;
}

export interface StudentBadge {
  id: string;
  studentId: string;
  badgeName: string;
  icon?: string;
  awardedAt: string;
}

export interface TeacherClassAnalytics {
  id: string;
  teacherId: string;
  classId: string;
  averageAttendance: number;
  quizCompletionRate: number;
  averagePerformance: number;
  weakConcepts: string[];
  updatedAt: string;
}

// --- NEW SPRINT 6 PRODUCTION PLATFORM TYPES ---

export interface ProductionNotification {
  id: string;
  studentId: string;
  notificationType: string;
  title: string;
  body: string;
  isRead: boolean;
  archived: boolean;
  deliveredVia: 'email' | 'push' | 'in-app' | 'whatsapp';
  createdAt: string;
}

export interface NotificationPreference {
  id: string;
  studentId: string;
  notificationType: string;
  priority: 'low' | 'medium' | 'high';
  digestMode: boolean;
  isMuted: boolean;
}

export interface EmailLog {
  id: string;
  studentId?: string;
  emailType: string;
  recipient: string;
  status: 'queued' | 'sent' | 'failed' | 'bounced';
  bounceReason?: string;
  createdAt: string;
}

export interface AnalyticsEvent {
  id: string;
  studentId?: string;
  eventType: string;
  category: string;
  valueText?: string;
  valueNumeric?: number;
  createdAt: string;
}

export interface AnalyticsDaily {
  id: string;
  dayDate: string;
  studyHours: number;
  activeUsersCount: number;
  aiRequestsCount: number;
  errorCount: number;
}

export interface AnalyticsWeekly {
  id: string;
  weekStart: string;
  studyHours: number;
  averageAccuracy: number;
  weakTopics: string[];
  strongTopics: string[];
  goalsNextWeek: string[];
}

export interface AnalyticsMonthly {
  id: string;
  monthStart: string;
  studyHours: number;
  activeUsersCount: number;
  completionRate: number;
}

export interface WorkerLog {
  id: string;
  requestId?: string;
  userId?: string;
  logLevel: 'TRACE' | 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'FATAL';
  workerName: string;
  moduleName: string;
  latencyMs: number;
  statusCode?: number;
  ip?: string;
  country?: string;
  aiProvider?: string;
  promptTokens: number;
  completionTokens: number;
  cacheHitRatio: number;
  message: string;
  createdAt: string;
}

export interface ErrorLog {
  id: string;
  requestId?: string;
  userId?: string;
  errorType: string;
  message: string;
  stackTrace?: string;
  createdAt: string;
}

export interface HealthSnapshot {
  id: string;
  componentName: string;
  status: 'healthy' | 'degraded' | 'down';
  latencyMs: number;
  errorMessage?: string;
  createdAt: string;
}

export interface SystemAlert {
  id: string;
  alertLevel: 'info' | 'warning' | 'critical';
  message: string;
  resolved: boolean;
  createdAt: string;
}

export interface StreamSession {
  id: string;
  studentId: string;
  sessionType: 'chat' | 'tutor' | 'doubt';
  tokenCount: number;
  createdAt: string;
}

export type RealtimeNotification = ProductionNotification;
export interface WeeklyReport {
  id: string;
  studentId: string;
  weekStart: string;
  hoursStudied: number;
  quizAccuracy: number;
  pyqsSolved: number;
  weakTopics: string[];
  strongTopics: string[];
  goalsNextWeek: string[];
  createdAt: string;
}
export interface EngagementLeaderboard {
  id: string;
  studentId: string;
  scope: 'global' | 'college' | 'branch';
  rank: number;
  score: number;
  asOfDate: string;
}
