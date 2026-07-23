import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { AuthenticationError } from '../../types/errors.types';
import { sendSuccess } from '../../utils/response.utils';
import { ChallengeRepository } from '../repositories/challenge.repository';
import { ProgressRepository } from '../repositories/progress.repository';
import { StudentRepository } from '../repositories/student.repository';
import { ProgressService } from '../services/progress.service';

export class ProgressController {
  private getService(c: Context): ProgressService {
    return new ProgressService(
      new ProgressRepository(c.env.DB),
      new StudentRepository(c.env.DB),
      new ChallengeRepository(c.env.DB),
    );
  }

  public getAnalytics = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const service = this.getService(c);
    const analytics = await service.getAnalyticsSummary(principal.userId);
    return sendSuccess(c, { analytics }, 200);
  };

  public listProgress = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const resourceType = c.req.query('resourceType') as 'subject' | 'topic' | 'chapter' | undefined;
    const service = this.getService(c);
    const progress = await service.listProgress(principal.userId, resourceType);
    return sendSuccess(c, { progress, total: progress.length }, 200);
  };

  public upsertProgress = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const body = c.get('body');
    const service = this.getService(c);
    const progress = await service.upsertProgress(principal.userId, body);
    return sendSuccess(c, { progress }, 200);
  };
}
