import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { AuthenticationError } from '../../types/errors.types';
import { sendSuccess } from '../../utils/response.utils';
import { ChallengeRepository } from '../repositories/challenge.repository';
import { StudentRepository } from '../repositories/student.repository';
import { DailyChallengeService } from '../services/daily-challenge.service';

export class ChallengeController {
  private getService(c: Context): DailyChallengeService {
    return new DailyChallengeService(
      new ChallengeRepository(c.env.DB),
      new StudentRepository(c.env.DB),
    );
  }

  public getToday = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const service = this.getService(c);
    const challenge = await service.getTodayChallenge(principal.userId);
    return sendSuccess(c, { challenge }, 200);
  };

  public startChallenge = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const service = this.getService(c);
    const challenge = await service.startChallenge(principal.userId);
    return sendSuccess(c, { challenge }, 200);
  };

  public submitChallenge = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const body = c.get('body');
    const service = this.getService(c);
    const result = await service.submitChallenge(
      principal.userId,
      Number(body.score ?? 0),
      Number(body.maxScore ?? 1),
    );
    return sendSuccess(c, result, 200);
  };

  public getHistory = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const limit = Number(c.req.query('limit') ?? '30');
    const service = this.getService(c);
    const history = await service.getChallengeHistory(principal.userId, limit);
    return sendSuccess(c, { history, total: history.length }, 200);
  };

  public getStreak = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const service = this.getService(c);
    const result = await service.getChallengeStreak(principal.userId);
    return sendSuccess(c, result, 200);
  };
}
