// src/modules/learn/types/learn.types.ts

export interface StudentAiMemory {
  id: string;
  studentId: string;
  memoryKey: string;
  memoryValue: string;
  category: 'preference' | 'habit' | 'cognitive' | 'history';
  createdAt: string;
  updatedAt: string;
}

export interface StudentLearningProfile {
  id: string;
  studentId: string;
  preferredExplanationStyle: 'concept-first' | 'beginner' | 'intermediate' | 'advanced';
  preferredLanguage: string;
  averageAttentionSpanMinutes: number;
  dailyStudyDurationMinutes: number;
  difficultyPreference: 'easy' | 'medium' | 'hard';
  createdAt: string;
  updatedAt: string;
}

export interface StudentLearningGoal {
  id: string;
  studentId: string;
  title: string;
  targetExam?: string;
  targetDate?: string;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudentStudyPlan {
  id: string;
  studentId: string;
  planType: 'exam_date_based' | 'daily_goal' | 'semester' | 'backlog_recovery' | 'crash_course' | 'revision';
  dailyTasks: Array<{ task: string; done: boolean; targetMinutes: number }>;
  weeklyGoals: string[];
  status: 'active' | 'completed' | 'paused';
  missedDaysCount: number;
  lastRebalancedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentRecommendation {
  id: string;
  studentId: string;
  recommendationType: 'pyq' | 'quiz' | 'notes' | 'flashcard' | 'video' | 'assignment' | 'mock';
  itemId: string;
  title: string;
  reasoning?: string;
  confidenceScore: number;
  isResolved: boolean;
  createdAt: string;
}

export interface StudentDoubt {
  id: string;
  studentId: string;
  subject?: string;
  doubtQuery: string;
  imageUrl?: string;
  resolvedExplanation?: string;
  practiceQuestions?: Array<{ questionText: string; answerText: string }>;
  createdAt: string;
}

export interface StudentChatMessage {
  id: string;
  sessionId: string;
  studentId: string;
  sender: 'student' | 'ai';
  messageText: string;
  createdAt: string;
}

export interface StudentLearningGap {
  id: string;
  studentId: string;
  subject: string;
  weakChapters: string[];
  weakConcepts: string[];
  weakFormulas: string[];
  weakNumericalSkills: number; // 0-5
  weakTheorySkills: number; // 0-5
  passingProbability: number; // 0.0 - 1.0
  distinctionProbability: number; // 0.0 - 1.0
  forgettingProbability: number; // 0.0 - 1.0
  createdAt: string;
  updatedAt: string;
}

export interface StudentMasteryScore {
  id: string;
  studentId: string;
  subject: string;
  chapter: string;
  masteryScore: number; // 0.0 - 1.0
  confidenceScore: number; // 0.0 - 1.0
  createdAt: string;
  updatedAt: string;
}

export interface StudentAiSession {
  id: string;
  studentId: string;
  subject?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentAiFeedback {
  id: string;
  studentId: string;
  targetType: 'tutor' | 'doubt' | 'chat';
  targetId: string;
  rating: number; // 1-5
  comment?: string;
  createdAt: string;
}
