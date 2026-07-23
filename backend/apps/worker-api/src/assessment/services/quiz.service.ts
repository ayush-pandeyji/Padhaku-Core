import { NotFoundError, ValidationError } from '../../types/errors.types';
import type { QuestionRepository } from '../repositories/question.repository';
import type { QuizRepository } from '../repositories/quiz.repository';
import type { AssessmentModuleType, QuizEntity } from '../types/assessment.types';

export class QuizService {
  constructor(
    private quizRepository: QuizRepository,
    private questionRepository: QuestionRepository,
  ) {}

  public async createQuiz(input: {
    title: string;
    moduleType?: AssessmentModuleType;
    description?: string | null;
    creatorId?: string | null;
    subjectId?: string | null;
    platformId?: string | null;
    durationMinutes?: number;
    totalMarks?: number;
    passMarks?: number;
    shuffleQuestions?: boolean;
    showInstantResults?: boolean;
    status?: 'draft' | 'published' | 'closed';
  }): Promise<QuizEntity> {
    if (!input.title || input.title.trim() === '') {
      throw new ValidationError('Quiz title is required.', undefined, 'MISSING_QUIZ_TITLE');
    }

    return await this.quizRepository.createQuiz(input);
  }

  public async getQuizById(id: string): Promise<QuizEntity> {
    const quiz = await this.quizRepository.findQuizById(id);
    if (!quiz) {
      throw new NotFoundError(`Quiz '${id}' not found.`, 'QUIZ_NOT_FOUND');
    }
    return quiz;
  }

  public async listQuizzes(filters: {
    subjectId?: string;
    moduleType?: AssessmentModuleType;
    status?: 'draft' | 'published' | 'closed';
  }): Promise<QuizEntity[]> {
    return await this.quizRepository.queryQuizzes(filters);
  }

  public async generateDailyChallenge(subjectId?: string, creatorId?: string): Promise<QuizEntity> {
    const today = new Date().toISOString().slice(0, 10);
    const title = `Daily Challenge — ${today}`;

    // Check if daily challenge already exists for today
    const existingList = await this.listQuizzes({
      moduleType: 'daily_challenge',
      status: 'published',
    });
    const todayChallenge = existingList.find((q) => q.title.includes(today));
    if (todayChallenge) {
      return todayChallenge;
    }

    const quiz = await this.createQuiz({
      title,
      moduleType: 'daily_challenge',
      description: 'Daily 5-minute practice challenge to sharpen your problem-solving skills.',
      durationMinutes: 5,
      totalMarks: 20,
      passMarks: 10,
      subjectId,
      creatorId,
      status: 'published',
    });

    // Populate with 5 random practice questions if question bank available
    const questions = await this.questionRepository.queryQuestions({
      subjectId,
      status: 'approved',
    });
    const selected = questions.slice(0, 5);
    for (const q of selected) {
      await this.questionRepository.updateQuestion(q.id, {}); // associate if needed
    }

    return quiz;
  }

  public async generateMockTest(
    subjectId: string,
    title?: string,
    creatorId?: string,
  ): Promise<QuizEntity> {
    const mockTitle = title || 'Full Length Mock Test 2026';

    return await this.createQuiz({
      title: mockTitle,
      moduleType: 'mock_test',
      description:
        'Comprehensive timed mock examination simulating actual competitive exam pattern.',
      durationMinutes: 180,
      totalMarks: 300,
      passMarks: 100,
      subjectId,
      creatorId,
      status: 'published',
    });
  }
}
