import { NotFoundError, ValidationError } from '../../types/errors.types';
import { slugify } from '../../utils/string.utils';
import type { ContentVersionRepository } from '../repositories/content-version.repository';
import type { ContentRepository } from '../repositories/content.repository';
import type {
  ContentItemEntity,
  ContentQueryFilters,
  ContentType,
  ContentWithDetails,
} from '../types/cms.types';

import { ICmsService } from './ICmsService';

export class CmsService implements ICmsService {
  constructor(
    private contentRepository: ContentRepository,
    private versionRepository: ContentVersionRepository,
  ) {}

  /**
   * Creates a new content item in `draft` workflow state and logs initial version 1 snapshot.
   */
  public async createContent(
    input: {
      title: string;
      contentType: ContentType;
      summary?: string;
      body?: string;
      platformId?: string;
      subjectId?: string;
      branchId?: string;
      tags?: string[];
      searchMetadata?: Record<string, unknown>;
      aiMetadata?: Record<string, unknown>;
      scheduledAt?: string;
    },
    authorId?: string,
  ): Promise<ContentItemEntity> {
    const baseSlug = slugify(input.title);
    const slug = `${baseSlug}-${crypto.randomUUID().substring(0, 8)}`;

    const created = await this.contentRepository.createContentItem({
      ...input,
      slug,
      authorId,
    });

    // Create version 1 snapshot log
    await this.versionRepository.createVersionSnapshot({
      contentId: created.id,
      version: 1,
      title: created.title,
      body: created.body,
      summary: created.summary,
      createdBy: authorId,
    });

    return created;
  }

  /**
   * Retrieves single content item by ID along with historical version snapshots.
   */
  public async getContentById(id: string): Promise<ContentWithDetails> {
    const item = await this.contentRepository.findContentById(id);
    if (!item) {
      throw new NotFoundError(
        `Content item with ID '${id}' does not exist or has been deleted.`,
        'CONTENT_NOT_FOUND',
      );
    }
    return item;
  }

  /**
   * Queries content items using multi-parameter filters.
   */
  public async queryContent(
    filters: ContentQueryFilters,
  ): Promise<{ items: ContentItemEntity[]; total: number }> {
    return await this.contentRepository.queryContent(filters);
  }

  /**
   * Performs keyword search across title, summary, and tags.
   */
  public async searchContent(
    q: string,
    filters?: ContentQueryFilters,
  ): Promise<{ items: ContentItemEntity[]; total: number }> {
    return await this.contentRepository.searchContent(q, filters);
  }

  /**
   * Updates content item details, increments version counter, and records historical version snapshot.
   */
  public async updateContent(
    id: string,
    input: {
      title?: string;
      summary?: string;
      body?: string;
      tags?: string[];
      searchMetadata?: Record<string, unknown>;
      aiMetadata?: Record<string, unknown>;
    },
    updatedBy?: string,
  ): Promise<ContentItemEntity> {
    const updated = await this.contentRepository.updateContentItem(id, input);

    if (!updated) {
      throw new NotFoundError(`Failed updating content item '${id}'.`, 'CONTENT_UPDATE_FAILED');
    }

    // Log new version snapshot
    await this.versionRepository.createVersionSnapshot({
      contentId: updated.id,
      version: updated.version,
      title: updated.title,
      body: updated.body,
      summary: updated.summary,
      createdBy: updatedBy,
    });

    return updated;
  }

  /**
   * Workflow transition: Draft / Review -> Published
   */
  public async publishContent(id: string, reviewerId?: string): Promise<ContentItemEntity> {
    const item = await this.getContentById(id);
    if (item.status === 'published') {
      return item;
    }

    const published = await this.contentRepository.updateWorkflowStatus(
      id,
      'published',
      reviewerId,
    );
    if (!published) {
      throw new NotFoundError(`Failed publishing content '${id}'.`, 'CONTENT_PUBLISH_FAILED');
    }
    return published;
  }

  /**
   * Workflow transition: Draft -> In Review
   */
  public async submitForReview(id: string): Promise<ContentItemEntity> {
    const item = await this.getContentById(id);
    if (item.status !== 'draft') {
      throw new ValidationError(
        `Content item must be in 'draft' status to submit for review. Current status: '${item.status}'.`,
        undefined,
        'INVALID_STATUS_TRANSITION',
      );
    }

    const review = await this.contentRepository.updateWorkflowStatus(id, 'in_review');
    if (!review) {
      throw new NotFoundError(
        `Failed submitting content '${id}' for review.`,
        'CONTENT_REVIEW_FAILED',
      );
    }
    return review;
  }

  /**
   * Workflow transition: Published / Draft -> Archived
   */
  public async archiveContent(id: string): Promise<ContentItemEntity> {
    const item = await this.getContentById(id);
    if (item.status === 'archived') {
      return item;
    }

    const archived = await this.contentRepository.updateWorkflowStatus(id, 'archived');
    if (!archived) {
      throw new NotFoundError(`Failed archiving content '${id}'.`, 'CONTENT_ARCHIVE_FAILED');
    }
    return archived;
  }

  /**
   * Soft deletes content item.
   */
  public async softDeleteContent(id: string): Promise<void> {
    await this.getContentById(id); // Ensure existence
    await this.contentRepository.softDeleteContent(id);
  }
}
