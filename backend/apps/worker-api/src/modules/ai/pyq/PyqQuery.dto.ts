// src/modules/ai/pyq/PyqQuery.dto.ts
export type ExamType =
  | 'mid_term'
  | 'end_term'
  | 'internal'
  | 'external'
  | 'competitive'
  | 'gate'
  | 'upsc';
export type QuestionDifficulty = 'easy' | 'medium' | 'hard' | 'all';

/**
 * DTO for querying Previous Year Questions (PYQ).
 * Supports rich filtering by subject, year, exam type, difficulty, and marks.
 */
export class PyqQueryDto {
  subject!: string;
  branch?: string;
  semester?: string;
  university?: string;
  examType?: ExamType;
  difficulty?: QuestionDifficulty;
  fromYear?: number;
  toYear?: number;
  limit?: number;
  topics?: string[];
  marks?: number;
  includeModelAnswer?: boolean;
  generateNotes?: boolean;
}
