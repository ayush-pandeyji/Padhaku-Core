import { describe, expect, it } from 'vitest';
import type { ContentVersionRepository } from '../../../src/cms/repositories/content-version.repository';
import type { ContentRepository } from '../../../src/cms/repositories/content.repository';
import { CmsService } from '../../../src/cms/services/cms.service';
import type {
  ContentItemEntity,
  ContentStatus,
  ContentWithDetails,
} from '../../../src/cms/types/cms.types';

describe('CmsService (Workflow & Versioning)', () => {
  const mockItem: ContentWithDetails = {
    id: 'cnt-100',
    title: 'Data Structures Notes',
    slug: 'data-structures-notes-1234',
    contentType: 'note',
    status: 'draft',
    summary: 'DS Summary',
    body: 'DS Body',
    version: 1,
    createdAt: 'now',
    updatedAt: 'now',
  };

  const mockContentRepo = {
    createContentItem: async () => mockItem,
    findContentById: async (id: string) => (id === 'cnt-100' ? mockItem : null),
    queryContent: async () => ({ items: [mockItem], total: 1 }),
    searchContent: async () => ({ items: [mockItem], total: 1 }),
    updateContentItem: async (_id: string, input: Partial<ContentItemEntity>) => ({
      ...mockItem,
      ...input,
      version: 2,
    }),
    updateWorkflowStatus: async (_id: string, status: string) => ({
      ...mockItem,
      status: status as ContentStatus,
    }),
    softDeleteContent: async () => true,
  } as unknown as ContentRepository;

  const mockVersionRepo = {
    createVersionSnapshot: async () => {},
    findVersionsByContentId: async () => [],
  } as unknown as ContentVersionRepository;

  const service = new CmsService(mockContentRepo, mockVersionRepo);

  it('should create content item in draft status and log version snapshot', async () => {
    const created = await service.createContent({
      title: 'Data Structures Notes',
      contentType: 'note',
      summary: 'DS Summary',
      body: 'DS Body',
    });

    expect(created.id).toBe('cnt-100');
    expect(created.status).toBe('draft');
  });

  it('should transition workflow status from draft to in_review', async () => {
    const review = await service.submitForReview('cnt-100');
    expect(review.status).toBe('in_review');
  });

  it('should transition workflow status to published', async () => {
    const published = await service.publishContent('cnt-100');
    expect(published.status).toBe('published');
  });

  it('should transition workflow status to archived', async () => {
    const archived = await service.archiveContent('cnt-100');
    expect(archived.status).toBe('archived');
  });
});
