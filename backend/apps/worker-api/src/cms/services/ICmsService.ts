import type {
  ContentItemEntity,
  ContentQueryFilters,
  ContentWithDetails,
} from '../types/cms.types';

export interface ICmsService {
  createContent(
    input: {
      title: string;
      contentType: any;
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
  ): Promise<ContentItemEntity>;

  getContentById(id: string): Promise<ContentWithDetails>;

  queryContent(
    filters: ContentQueryFilters,
  ): Promise<{ items: ContentItemEntity[]; total: number }>;

  searchContent(
    q: string,
    filters?: ContentQueryFilters,
  ): Promise<{ items: ContentItemEntity[]; total: number }>;

  updateContent(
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
  ): Promise<ContentItemEntity>;

  publishContent(id: string, reviewerId?: string): Promise<ContentItemEntity>;

  submitForReview(id: string): Promise<ContentItemEntity>;

  archiveContent(id: string): Promise<ContentItemEntity>;

  softDeleteContent(id: string): Promise<void>;
}
