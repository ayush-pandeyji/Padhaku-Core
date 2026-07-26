import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { sendSuccess } from '../../utils/response.utils';
import { QuestionRepository } from '../repositories/question.repository';
import { QuizRepository } from '../repositories/quiz.repository';
import { QuizService } from '../services/quiz.service';
import type { AssessmentModuleType } from '../types/assessment.types';

export class QuizController {
  private getService(c: Context): QuizService {
    const quizRepo = new QuizRepository(c.env.DB);
    const questionRepo = new QuestionRepository(c.env.DB);
    return new QuizService(quizRepo, questionRepo);
  }

  public createQuiz = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    const body = c.get('body');
    const service = this.getService(c);
    const quiz = await service.createQuiz({
      ...body,
      creatorId: principal?.userId,
    });
    return sendSuccess(c, { quiz }, 201);
  };

  public listQuizzes = async (c: Context): Promise<Response> => {
    const subjectId = c.req.query('subjectId');
    const moduleType = c.req.query('moduleType') as AssessmentModuleType | undefined;
    const status = c.req.query('status') as 'draft' | 'published' | 'closed' | undefined;

    const service = this.getService(c);
    const quizzes = await service.listQuizzes({ subjectId, moduleType, status });
    return sendSuccess(c, { quizzes, total: quizzes.length }, 200);
  };

  public getDailyChallenge = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    const subjectId = c.req.query('subjectId');
    const service = this.getService(c);
    const quiz = await service.generateDailyChallenge(subjectId, principal?.userId);
    return sendSuccess(c, { quiz }, 200);
  };

  public createMockTest = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    const body = c.get('body') as { subjectId?: string; title?: string };
    const service = this.getService(c);
    const quiz = await service.generateMockTest(
      body.subjectId || '',
      body.title,
      principal?.userId,
    );
    return sendSuccess(c, { quiz }, 201);
  };

  public getQuiz = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getService(c);
    const quiz = await service.getQuizById(id);

    const questions = await c.env.DB.prepare(`
      SELECT * FROM quiz_questions WHERE quiz_id = ?
    `)
      .bind(id)
      .all();

    const mappedQuestions = [];
    for (const q of questions.results as any[]) {
      const options = await c.env.DB.prepare(`
        SELECT id, option_text, is_correct, explanation FROM question_options WHERE question_id = ?
      `)
        .bind(q.id)
        .all();

      mappedQuestions.push({
        ...q,
        options: options.results,
      });
    }

    return sendSuccess(c, { quiz: { ...quiz, questions: mappedQuestions } }, 200);
  };
}
