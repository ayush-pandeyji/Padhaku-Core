import { ConflictError, NotFoundError } from '../../types/errors.types';
import type { OrganizationRepository } from '../repositories/organization.repository';
import type { PlatformRepository } from '../repositories/platform.repository';
import type {
  OrganizationEntity,
  PlatformEntity,
  PlatformWithBranding,
} from '../types/platform.types';

export class PlatformService {
  constructor(
    private platformRepository: PlatformRepository,
    private organizationRepository: OrganizationRepository,
  ) {}

  public async getAllPlatforms(): Promise<PlatformWithBranding[]> {
    return await this.platformRepository.findAllPlatforms();
  }

  public async getPlatformById(id: string): Promise<PlatformWithBranding> {
    const platform = await this.platformRepository.findPlatformById(id);
    if (!platform) {
      throw new NotFoundError(`Platform tenant '${id}' not found.`, 'PLATFORM_NOT_FOUND');
    }
    return platform;
  }

  public async createPlatform(data: {
    name: string;
    slug: string;
    description?: string;
    domainUrl?: string;
  }): Promise<PlatformEntity> {
    const existing = await this.platformRepository.findPlatformBySlug(data.slug);
    if (existing) {
      throw new ConflictError(
        `Platform with slug '${data.slug}' already exists.`,
        'PLATFORM_SLUG_EXISTS',
      );
    }

    return await this.platformRepository.createPlatform(data);
  }

  public async updatePlatform(
    id: string,
    data: { name?: string; description?: string; domainUrl?: string; isActive?: boolean },
  ): Promise<PlatformEntity> {
    await this.getPlatformById(id); // Ensure existence
    const updated = await this.platformRepository.updatePlatform(id, data);
    if (!updated) {
      throw new NotFoundError(`Failed updating platform '${id}'.`, 'PLATFORM_UPDATE_FAILED');
    }
    return updated;
  }

  public async deletePlatform(id: string): Promise<void> {
    await this.getPlatformById(id); // Ensure existence
    await this.platformRepository.deletePlatform(id);
  }

  public async getAllOrganizations(): Promise<OrganizationEntity[]> {
    return await this.organizationRepository.findAllOrganizations();
  }
}
