// src/cms/adapters/LocalCMSAdapter.ts
//
// Standalone Mode Local Adapter for CMS Service.
// Used when CMS_SERVICE binding is unavailable (downstream Worker not deployed).
// Writes directly to D1 via the existing CmsService.
//
// To switch back to distributed mode:
//   1. Uncomment the CMS_SERVICE binding in wrangler.jsonc
//   2. The CmsController will automatically route to RemoteCmsServiceAdapter
//
import type { ICmsService } from '../services/ICmsService';
import { CmsService } from '../services/cms.service';
import { ContentRepository } from '../repositories/content.repository';
import { ContentVersionRepository } from '../repositories/content-version.repository';
import type {
  ContentItemEntity,
  ContentQueryFilters,
  ContentWithDetails,
} from '../types/cms.types';

/**
 * LocalCMSAdapter implements ICmsService by writing directly to D1.
 * No remote Worker call is made. All existing CmsService logic (versioning,
 * workflow transitions, soft deletion) runs in-process.
 *
 * This is the canonical "standalone mode" implementation for the CMS domain.
 */
export class LocalCMSAdapter implements ICmsService {
  private readonly inner: CmsService;

  constructor(db: D1Database) {
    const contentRepo = new ContentRepository(db);
    const versionRepo = new ContentVersionRepository(db);
    this.inner = new CmsService(contentRepo, versionRepo);
  }

  public createContent(input: any, authorId?: string): Promise<ContentItemEntity> {
    return this.inner.createContent(input, authorId);
  }

  public getContentById(id: string): Promise<ContentWithDetails> {
    return this.inner.getContentById(id);
  }

  public queryContent(
    filters: ContentQueryFilters,
  ): Promise<{ items: ContentItemEntity[]; total: number }> {
    return this.inner.queryContent(filters);
  }

  public searchContent(
    q: string,
    filters?: ContentQueryFilters,
  ): Promise<{ items: ContentItemEntity[]; total: number }> {
    return this.inner.searchContent(q, filters);
  }

  public updateContent(id: string, input: any, updatedBy?: string): Promise<ContentItemEntity> {
    return this.inner.updateContent(id, input, updatedBy);
  }

  public publishContent(id: string, reviewerId?: string): Promise<ContentItemEntity> {
    return this.inner.publishContent(id, reviewerId);
  }

  public submitForReview(id: string): Promise<ContentItemEntity> {
    return this.inner.submitForReview(id);
  }

  public archiveContent(id: string): Promise<ContentItemEntity> {
    return this.inner.archiveContent(id);
  }

  public softDeleteContent(id: string): Promise<void> {
    return this.inner.softDeleteContent(id);
  }
}
