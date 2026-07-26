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

export interface RealtimeNotification {
  id: string;
  studentId: string;
  notificationType: 'study_reminder' | 'achievement' | 'streak' | 'announcement';
  title: string;
  body: string;
  isRead: boolean;
  deliveredVia: 'email' | 'push' | 'in-app';
  createdAt: string;
}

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
