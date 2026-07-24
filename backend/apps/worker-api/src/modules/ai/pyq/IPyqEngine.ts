// src/modules/ai/pyq/IPyqEngine.ts
import type { PyqQueryDto } from './PyqQuery.dto';
import type { PYQRecord } from './PyqRepository';
import type { ContentResponse } from '../content/types/ContentResponse';

export interface PyqReport {
  questions: PYQRecord[];
  totalFound: number;
  mostFrequent: PYQRecord[];
  yearDistribution: Record<number, number>;
  difficultyDistribution: Record<string, number>;
  modelAnswers?: ContentResponse[];
  generatedNotesId?: string;
}

/**
 * Interface for the PYQ Intelligence Engine.
 */
export interface IPyqEngine {
  /**
   * Fetch and analyse previous year questions.
   * Optionally generates model answers and associated notes.
   */
  analyse(query: PyqQueryDto): Promise<PyqReport>;

  /**
   * Generate an AI model answer for a specific PYQ.
   */
  generateModelAnswer(pyqId: string): Promise<ContentResponse>;
}
