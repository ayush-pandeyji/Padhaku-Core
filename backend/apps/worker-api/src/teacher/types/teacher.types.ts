export interface TeacherProfileEntity {
  userId: string;
  institutionName: string | null;
  qualification: string | null;
  bio: string | null;
  verificationStatus: 'unverified' | 'verified' | 'expert';
  contentCount: number;
  isPublic: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TeacherSettingsEntity {
  teacherId: string;
  theme: string;
  language: string;
  notificationEmail: boolean;
  notificationPush: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TeacherClassEntity {
  id: string;
  teacherId: string;
  collegeId: string | null;
  departmentId: string | null;
  branchId: string | null;
  semesterId: string | null;
  subjectId: string;
  batchYear: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NoteEntity {
  id: string;
  title: string;
  slug: string;
  subjectId: string;
  topicId: string | null;
  authorId: string;
  contentMarkdown: string;
  estimatedReadMinutes: number;
  status: 'draft' | 'in_review' | 'published' | 'archived';
  productId: 'PORTAL' | 'JUNIORS' | 'COMPETITIVE' | 'GOVT';
  version: number;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface TeacherCommunicationEntity {
  id: string;
  teacherId: string;
  classId: string | null;
  title: string;
  content: string;
  communicationType: 'announcement' | 'message' | 'alert';
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

// Request and Response DTOs
export interface UpdateTeacherProfileInput {
  institutionName?: string;
  qualification?: string;
  bio?: string;
  isPublic?: boolean;
}

export interface UpdateTeacherSettingsInput {
  theme?: string;
  language?: string;
  notificationEmail?: boolean;
  notificationPush?: boolean;
}

export interface CreateClassMappingInput {
  collegeId?: string;
  departmentId?: string;
  branchId?: string;
  semesterId?: string;
  subjectId: string;
  batchYear: number;
}

export interface CreateNoteInput {
  title: string;
  slug: string;
  subjectId: string;
  topicId?: string;
  contentMarkdown: string;
  estimatedReadMinutes?: number;
  productId?: 'PORTAL' | 'JUNIORS' | 'COMPETITIVE' | 'GOVT';
  status?: 'draft' | 'in_review' | 'published' | 'archived';
}

export interface UpdateNoteInput extends Partial<CreateNoteInput> {}

export interface CreateCommunicationInput {
  classId?: string;
  title: string;
  content: string;
  communicationType: 'announcement' | 'message' | 'alert';
}

export interface QuestionPaperBlueprint {
  subjectId: string;
  topicIds: string[];
  totalMarks: number;
  difficultyDistribution: {
    easy: number; // percentage
    medium: number;
    hard: number;
  };
  questionTypes: string[]; // ['single_choice', 'subjective']
}

export interface GeneratedQuestionPaper {
  paperId: string;
  subjectId: string;
  topicsSelected: string[];
  totalMarksRequested: number;
  totalMarksGenerated: number;
  difficultyDistributionApplied: {
    easy: number;
    medium: number;
    hard: number;
  };
  generatedAt: string;
  creatorId: string;
  questions: {
    id: string;
    body: string;
    type: string;
    difficulty: string;
    marks: number;
    negativeMarks: number;
    options: Record<string, unknown>[];
    solutionExplanation: string | null;
  }[];
}

export interface TeacherFileEntity {
  id: string;
  teacherId: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  createdAt: string;
}

export interface CreateTeacherFileInput {
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
}

export interface TeacherCalendarEventEntity {
  id: string;
  teacherId: string;
  classId: string | null;
  title: string;
  description: string | null;
  startAt: string;
  endAt: string;
  eventType: 'lecture' | 'exam' | 'meeting' | 'other';
  createdAt: string;
  updatedAt: string;
}

export interface CreateTeacherCalendarEventInput {
  classId?: string;
  title: string;
  description?: string;
  startAt: string;
  endAt: string;
  eventType: 'lecture' | 'exam' | 'meeting' | 'other';
}

export interface TeacherNotificationEntity {
  id: string;
  teacherId: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
