// src/modules/recommendation/types/recommendation.types.ts

export type RecommendationType =
  | 'notes'
  | 'quiz'
  | 'pyq'
  | 'formula_sheet'
  | 'current_affairs'
  | 'assignment';

export interface StudentProfile {
  userId: string;
  branch: string;
  semester: number;
  department: string;
  exam: 'GATE' | 'JEE' | 'NEET' | 'GTU' | 'NONE';
  studyTimeMinutesPerDay: number;
  learningSpeed: 'slow' | 'moderate' | 'fast';
  bookmarks: string[];
  downloadsCount: number;
  searchHistory: string[];
  weakTopics: string[];
  strongTopics: string[];
  quizAccuracy: number; // 0.0 to 1.0
  revisionFrequencyDays: number;
  previousPerformanceScore: number; // 0.0 to 1.0
}

export interface RecommendationItem {
  id: string;
  title: string;
  type: RecommendationType;
  difficulty: 'easy' | 'medium' | 'hard';
  topicName: string;
  relevanceScore: number; // 0.0 to 1.0
  reason: string;
}

export interface StudyPlanItem {
  dayNumber: number;
  title: string;
  durationMinutes: number;
  suggestedAction: string;
  topics: string[];
}

export interface StudyPlan {
  id: string;
  userId: string;
  planType: 'daily' | 'weekly' | 'monthly' | 'exam_countdown' | 'gtu_revision' | 'gate_revision';
  createdAt: string;
  schedule: StudyPlanItem[];
}

export interface TeacherRecommendation {
  topicName: string;
  demandLevel: 'low' | 'medium' | 'high';
  studentAverageAccuracy: number;
  suggestedAction: string; // e.g., "Create a quiz on recursion"
}

export interface AdminRecommendation {
  type: 'cost' | 'storage' | 'search' | 'performance';
  severity: 'low' | 'medium' | 'high';
  description: string;
  potentialSavingsEstimate?: string;
  action: string;
}
