import type { Context } from 'hono';
import { sendSuccess } from '../../utils/response.utils';
import { FeatureFlagRepository } from '../repositories/feature-flag.repository';
import { FeatureFlagService } from '../services/feature-flag.service';

export class FeatureFlagController {
  private getFeatureFlagService(c: Context): FeatureFlagService {
    const repo = new FeatureFlagRepository(c.env.DB);
    return new FeatureFlagService(repo);
  }

  public getFeatureFlags = async (c: Context): Promise<Response> => {
    const platformId = c.req.query('platformId');
    const service = this.getFeatureFlagService(c);
    const flagsMap = await service.getFeatureFlags(platformId);
    const entities = await service.getFeatureFlagEntities(platformId);
    return sendSuccess(c, { flags: flagsMap, details: entities }, 200);
  };

  public updateFeatureFlags = async (c: Context): Promise<Response> => {
    const body = c.get('body') as {
      flags: Array<{ flagKey: string; isEnabled: boolean; platformId?: string }>;
    };
    const service = this.getFeatureFlagService(c);
    const updatedFlagsMap = await service.updateFeatureFlags(body.flags);
    return sendSuccess(
      c,
      { flags: updatedFlagsMap, message: 'Feature flags updated successfully.' },
      200,
    );
  };
}
