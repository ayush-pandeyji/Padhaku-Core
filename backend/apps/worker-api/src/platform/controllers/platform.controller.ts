import type { Context } from 'hono';
import { sendPaginated, sendSuccess } from '../../utils/response.utils';
import { OrganizationRepository } from '../repositories/organization.repository';
import { PlatformRepository } from '../repositories/platform.repository';
import { PlatformService } from '../services/platform.service';

export class PlatformController {
  private getPlatformService(c: Context): PlatformService {
    const platformRepo = new PlatformRepository(c.env.DB);
    const orgRepo = new OrganizationRepository(c.env.DB);
    return new PlatformService(platformRepo, orgRepo);
  }

  public getPlatforms = async (c: Context): Promise<Response> => {
    const service = this.getPlatformService(c);
    const platforms = await service.getAllPlatforms();
    return sendPaginated(c, platforms, 1, platforms.length || 10, platforms.length);
  };

  public createPlatform = async (c: Context): Promise<Response> => {
    const body = c.get('body') as {
      name: string;
      slug: string;
      description?: string;
      domainUrl?: string;
    };
    const service = this.getPlatformService(c);
    const platform = await service.createPlatform(body);
    return sendSuccess(c, { platform }, 201);
  };

  public updatePlatform = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const body = c.get('body') as {
      name?: string;
      description?: string;
      domainUrl?: string;
      isActive?: boolean;
    };
    const service = this.getPlatformService(c);
    const platform = await service.updatePlatform(id, body);
    return sendSuccess(c, { platform }, 200);
  };

  public deletePlatform = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getPlatformService(c);
    await service.deletePlatform(id);
    return sendSuccess(c, { message: `Platform '${id}' deactivated successfully.` }, 200);
  };

  public getOrganizations = async (c: Context): Promise<Response> => {
    const service = this.getPlatformService(c);
    const organizations = await service.getAllOrganizations();
    return sendPaginated(c, organizations, 1, organizations.length || 10, organizations.length);
  };
}
