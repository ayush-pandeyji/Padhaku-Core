export type AssessmentModuleType =
  | 'quiz'
  | 'mock_test'
  | 'daily_challenge'
  | 'weekly_challenge'
  | 'live_exam'
  | 'pyq'
  | 'assignment'
  | 'question_bank';

export type QuestionType =
  | 'single_choice'
  | 'multiple_choice'
  | 'true_false'
  | 'fill_blank'
  | 'numerical'
  | 'subjective'
  | 'file_upload'
  | 'diagram'
  | 'coding';

export type QuestionDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

export type QuestionStatus = 'draft' | 'in_review' | 'approved' | 'rejected';

export type AttemptStatus = 'in_progress' | 'submitted' | 'timed_out' | 'abandoned';

export interface QuizEntity {
  id: string;
  title: string;
  description?: string | null;
  creatorId?: string | null;
  subjectId?: string | null;
  platformId?: string | null;
  moduleType: AssessmentModuleType;
  durationMinutes: number;
  totalMarks: number;
  passMarks: number;
  shuffleQuestions: boolean;
  showInstantResults: boolean;
  status: 'draft' | 'published' | 'closed';
  startAt?: string | null;
  endAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionOptionEntity {
  id: string;
  questionId: string;
  optionText: string;
  isCorrect: boolean;
  explanation?: string | null;
  orderIndex: number;
}

export interface QuizQuestionEntity {
  id: string;
  quizId?: string | null;
  subjectId?: string | null;
  topicId?: string | null;
  questionType: QuestionType;
  questionBody: string;
  solutionExplanation?: string | null;
  difficulty: QuestionDifficulty;
  marks: number;
  negativeMarks: number;
  source: string;
  status: QuestionStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
  options?: QuestionOptionEntity[];
}

export interface QuizAttemptEntity {
  id: string;
  quizId: string;
  studentId: string;
  attemptNumber: number;
  status: AttemptStatus;
  timeSpentSeconds: number;
  totalScore?: number | null;
  percentage?: number | null;
  startedAt: string;
  submittedAt?: string | null;
}

export interface AttemptResponseEntity {
  id: string;
  attemptId: string;
  questionId: string;
  userResponse?: string | null;
  isBookmarked: boolean;
  isMarkedForReview: boolean;
  timeSpentSeconds: number;
  isCorrect?: boolean | null;
  marksAwarded?: number | null;
  createdAt: string;
  updatedAt: string;
}

export interface QuizResultEntity {
  id: string;
  attemptId: string;
  quizId: string;
  studentId: string;
  score: number;
  totalMarks: number;
  accuracyPercentage: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  rank?: number | null;
  percentile?: number | null;
  analytics?: Record<string, unknown> | null;
  createdAt: string;
}
