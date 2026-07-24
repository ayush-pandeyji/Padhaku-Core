// src/modules/ai/quiz/IQuizEngine.ts
import type { QuizRequestDto } from './QuizRequest.dto';
import type { QuizEntity, QuizQuestionEntity } from '../../../assessment/types/assessment.types';

export interface QuizGenerationResult {
  quiz: QuizEntity;
  questions: QuizQuestionEntity[];
}

/**
 * Interface for the Quiz & Assessment AI Engine.
 */
export interface IQuizEngine {
  /**
   * Generate an automated quiz with questions via AI and save it in the database.
   */
  generateQuiz(request: QuizRequestDto): Promise<QuizGenerationResult>;
}
