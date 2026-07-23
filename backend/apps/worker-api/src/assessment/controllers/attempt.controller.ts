import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { AuthenticationError } from '../../types/errors.types';
import { sendSuccess } from '../../utils/response.utils';
import { AttemptRepository } from '../repositories/attempt.repository';
import { QuestionRepository } from '../repositories/question.repository';
import { QuizRepository } from '../repositories/quiz.repository';
import { ResultRepository } from '../repositories/result.repository';
import { AnalyticsEngine } from '../services/analytics.engine';
import { AttemptService } from '../services/attempt.service';
import { ScoringEngine } from '../services/scoring.engine';

export class AttemptController {
  private getService(c: Context): AttemptService {
    const attemptRepo = new AttemptRepository(c.env.DB);
    const quizRepo = new QuizRepository(c.env.DB);
    const questionRepo = new QuestionRepository(c.env.DB);
    const resultRepo = new ResultRepository(c.env.DB);
    const scoringEngine = new ScoringEngine();
    const analyticsEngine = new AnalyticsEngine();

    return new AttemptService(
      attemptRepo,
      quizRepo,
      questionRepo,
      resultRepo,
      scoringEngine,
      analyticsEngine,
    );
  }

  public startAttempt = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal)
      throw new AuthenticationError('Authentication required to start attempt session.');

    const body = c.get('body') as { quizId: string };
    const service = this.getService(c);
    const { attempt, responses } = await service.startOrResumeAttempt(
      body.quizId,
      principal.userId,
    );
    return sendSuccess(c, { attempt, responses }, 201);
  };

  public autoSave = async (c: Context): Promise<Response> => {
    const body = c.get('body');
    const service = this.getService(c);
    const response = await service.autoSaveResponse(body);
    return sendSuccess(c, { response }, 200);
  };

  public submitAttempt = async (c: Context): Promise<Response> => {
    const attemptId =
      c.req.query('attemptId') || (c.get('body') as { attemptId?: string })?.attemptId || '';
    const service = this.getService(c);
    const result = await service.submitAndEvaluateAttempt(attemptId);
    return sendSuccess(c, { result }, 200);
  };

  public getResults = async (c: Context): Promise<Response> => {
    const attemptId = c.req.query('attemptId');
    const service = this.getService(c);
    if (!attemptId) {
      const principal = c.get('principal') as AuthPrincipal | undefined;
      const resultRepo = new ResultRepository(c.env.DB);
      const results = await resultRepo.findStudentResults(principal?.userId || '');
      return sendSuccess(c, { results, total: results.length }, 200);
    }

    const result = await service.getAttemptResult(attemptId);
    return sendSuccess(c, { result }, 200);
  };
}
