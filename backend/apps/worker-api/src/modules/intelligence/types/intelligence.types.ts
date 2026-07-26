// src/modules/intelligence/types/intelligence.types.ts

export type JobStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type JobStage = 'upload' | 'extraction' | 'analysis' | 'generation' | 'completed';

export interface IntelligenceJobEntity {
  id: string;
  ownerId: string | null;
  assetId: string | null;
  status: JobStatus;
  stage: JobStage;
  subject: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ExtractedContentEntity {
  id: string;
  jobId: string;
  extractedText: string;
  formulas: string[] | null;
  tables: Record<string, any>[] | null;
  images: string[] | null;
  pageCount: number;
  createdAt: string;
}

export interface AIAnalysisEntity {
  id: string;
  jobId: string;
  university: string | null;
  college: string | null;
  branch: string | null;
  semester: number | null;
  subject: string | null;
  module: string | null;
  unit: string | null;
  chapter: string | null;
  topic: string | null;
  subtopic: string | null;
  difficulty: 'easy' | 'medium' | 'hard' | null;
  keywords: string[] | null;
  learningOutcomes: string[] | null;
  createdAt: string;
}

export interface PYQQuestionDetails {
  questionNumber: string;
  marks: number;
  type: string;
  body: string;
  bloomTaxonomy: string;
}

export interface PYQAnalysisEntity {
  id: string;
  jobId: string;
  questions: PYQQuestionDetails[] | null;
  repeatedQuestionsCount: number;
  createdAt: string;
}

export interface FlashcardItem {
  front: string;
  back: string;
}

export interface AIGeneratedAssetEntity {
  id: string;
  jobId: string;
  quizId: string | null;
  revisionNotes: string | null;
  flashcards: FlashcardItem[] | null;
  formulaSheet: string | null;
  mindMap: string | null;
  createdAt: string;
}

export interface UploadJobResponse {
  jobId: string;
  status: JobStatus;
  stage: JobStage;
  createdAt: string;
}
