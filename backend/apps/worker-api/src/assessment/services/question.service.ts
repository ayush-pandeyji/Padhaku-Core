import { NotFoundError, ValidationError } from '../../types/errors.types';
import type { QuestionRepository } from '../repositories/question.repository';
import type {
  QuestionDifficulty,
  QuestionStatus,
  QuestionType,
  QuizQuestionEntity,
} from '../types/assessment.types';

export class QuestionService {
  constructor(private questionRepository: QuestionRepository) {}

  public async createQuestion(input: {
    questionBody: string;
    questionType: QuestionType;
    quizId?: string | null;
    subjectId?: string | null;
    topicId?: string | null;
    difficulty?: QuestionDifficulty;
    marks?: number;
    negativeMarks?: number;
    solutionExplanation?: string | null;
    options?: Array<{ optionText: string; isCorrect: boolean; explanation?: string }>;
  }): Promise<QuizQuestionEntity> {
    if (!input.questionBody || input.questionBody.trim() === '') {
      throw new ValidationError(
        'Question statement body is required.',
        undefined,
        'MISSING_QUESTION_BODY',
      );
    }

    return await this.questionRepository.createQuestion(input);
  }

  public async getQuestionById(id: string): Promise<QuizQuestionEntity> {
    const question = await this.questionRepository.findQuestionById(id);
    if (!question) {
      throw new NotFoundError(`Question '${id}' not found.`, 'QUESTION_NOT_FOUND');
    }
    return question;
  }

  public async listQuestions(filters: {
    quizId?: string;
    subjectId?: string;
    questionType?: QuestionType;
    difficulty?: QuestionDifficulty;
    status?: QuestionStatus;
  }): Promise<QuizQuestionEntity[]> {
    return await this.questionRepository.queryQuestions(filters);
  }

  public async updateQuestion(
    id: string,
    updates: {
      questionBody?: string;
      solutionExplanation?: string | null;
      difficulty?: QuestionDifficulty;
      marks?: number;
      negativeMarks?: number;
      status?: QuestionStatus;
    },
  ): Promise<QuizQuestionEntity> {
    await this.getQuestionById(id); // Ensure existence
    const updated = await this.questionRepository.updateQuestion(id, updates);
    if (!updated) {
      throw new NotFoundError(`Failed updating question '${id}'.`, 'UPDATE_QUESTION_FAILED');
    }
    return updated;
  }

  public async deleteQuestion(id: string): Promise<void> {
    await this.getQuestionById(id); // Ensure existence
    await this.questionRepository.deleteQuestion(id);
  }

  public async updateReviewStatus(id: string, status: QuestionStatus): Promise<QuizQuestionEntity> {
    return await this.updateQuestion(id, { status });
  }

  public async importQuestionsJson(
    rawJson: string,
    defaultSubjectId?: string,
  ): Promise<{ importedCount: number; questions: QuizQuestionEntity[] }> {
    let items: unknown[];
    try {
      items = JSON.parse(rawJson);
    } catch {
      throw new ValidationError(
        'Invalid JSON format provided for question bank import.',
        undefined,
        'INVALID_IMPORT_JSON',
      );
    }

    if (!Array.isArray(items)) {
      throw new ValidationError(
        'Import payload must be a JSON array of questions.',
        undefined,
        'INVALID_IMPORT_ARRAY',
      );
    }

    const imported: QuizQuestionEntity[] = [];
    for (const item of items) {
      const q = item as Partial<QuizQuestionEntity> & {
        options?: Array<{ optionText: string; isCorrect: boolean }>;
      };
      if (q.questionBody && q.questionType) {
        const created = await this.createQuestion({
          questionBody: q.questionBody,
          questionType: q.questionType,
          subjectId: q.subjectId || defaultSubjectId,
          topicId: q.topicId,
          difficulty: q.difficulty || 'medium',
          marks: q.marks ?? 4,
          negativeMarks: q.negativeMarks ?? 1,
          solutionExplanation: q.solutionExplanation,
          options: q.options || [],
        });
        imported.push(created);
      }
    }

    return { importedCount: imported.length, questions: imported };
  }

  public async exportQuestionsJson(subjectId?: string): Promise<QuizQuestionEntity[]> {
    return await this.listQuestions({ subjectId });
  }
}
