export type AssignmentType =
  | 'mcq'
  | 'subjective'
  | 'mixed'
  | 'file_upload'
  | 'programming'
  | 'ai_generated';

export type AssignmentStatus = 'draft' | 'published' | 'closed' | 'archived';

export type SubmissionStatus = 'draft' | 'submitted' | 'graded' | 'returned';

export interface RubricEntity {
  id: string;
  assignmentId: string;
  criteriaName: string;
  description?: string | null;
  maxPoints: number;
  orderIndex: number;
}

export interface RubricScoreEntity {
  id: string;
  submissionId: string;
  rubricId: string;
  pointsAwarded: number;
  comments?: string | null;
}

export interface AssignmentEntity {
  id: string;
  title: string;
  description?: string | null;
  creatorId?: string | null;
  subjectId?: string | null;
  platformId?: string | null;
  assignmentType: AssignmentType;
  maxMarks: number;
  passMarks: number;
  dueAt: string;
  availableFrom: string;
  allowLateSubmission: boolean;
  latePenaltyPercentage: number;
  status: AssignmentStatus;
  version: number;
  createdAt: string;
  updatedAt: string;
  rubrics?: RubricEntity[];
}

export interface SubmissionEntity {
  id: string;
  assignmentId: string;
  studentId: string;
  status: SubmissionStatus;
  submissionText?: string | null;
  attachmentAssetId?: string | null;
  submittedAt?: string | null;
  isLate: boolean;
  score?: number | null;
  teacherFeedback?: string | null;
  studentFeedback?: string | null;
  evaluatorId?: string | null;
  evaluatedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  rubricScores?: RubricScoreEntity[];
}
