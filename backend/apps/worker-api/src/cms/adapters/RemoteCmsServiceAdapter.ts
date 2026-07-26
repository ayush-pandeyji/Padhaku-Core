import type { Fetcher } from '@cloudflare/workers-types';
import type { ICmsService } from '../services/ICmsService';
import type {
  ContentItemEntity,
  ContentQueryFilters,
  ContentWithDetails,
} from '../types/cms.types';

export class RemoteCmsServiceAdapter implements ICmsService {
  constructor(private readonly fetcher: Fetcher) {}

  private async fetchJson<T>(path: string, options: RequestInit = {}): Promise<T> {
    const res = await this.fetcher.fetch(`http://cms-service${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    if (!res.ok) {
      throw new Error(`RemoteCmsService error: ${res.statusText}`);
    }
    const body = (await res.json()) as any;
    if (body && typeof body === 'object' && 'data' in body) {
      return body.data as T;
    }
    return body as T;
  }

  public async createContent(input: any, authorId?: string): Promise<ContentItemEntity> {
    return this.fetchJson<ContentItemEntity>('/v1/content', {
      method: 'POST',
      headers: authorId ? { 'X-Author-Id': authorId } : {},
      body: JSON.stringify(input),
    });
  }

  public async getContentById(id: string): Promise<ContentWithDetails> {
    return this.fetchJson<ContentWithDetails>(`/v1/content/${id}`);
  }

  public async queryContent(
    filters: ContentQueryFilters,
  ): Promise<{ items: ContentItemEntity[]; total: number }> {
    const params = new URLSearchParams();
    if (filters.contentType) params.append('contentType', filters.contentType);
    if (filters.status) params.append('status', filters.status);
    if (filters.subjectId) params.append('subjectId', filters.subjectId);
    if (filters.platformId) params.append('platformId', filters.platformId);
    if (filters.branchId) params.append('branchId', filters.branchId);
    if (filters.tag) params.append('tag', filters.tag);
    if (filters.page) params.append('page', String(filters.page));
    if (filters.limit) params.append('limit', String(filters.limit));

    return this.fetchJson<{ items: ContentItemEntity[]; total: number }>(
      `/v1/content?${params.toString()}`,
    );
  }

  public async searchContent(
    q: string,
    filters?: ContentQueryFilters,
  ): Promise<{ items: ContentItemEntity[]; total: number }> {
    const params = new URLSearchParams();
    params.append('q', q);
    if (filters) {
      if (filters.contentType) params.append('contentType', filters.contentType);
      if (filters.status) params.append('status', filters.status);
      if (filters.page) params.append('page', String(filters.page));
      if (filters.limit) params.append('limit', String(filters.limit));
    }
    return this.fetchJson<{ items: ContentItemEntity[]; total: number }>(
      `/v1/content/search?${params.toString()}`,
    );
  }

  public async updateContent(
    id: string,
    input: any,
    updatedBy?: string,
  ): Promise<ContentItemEntity> {
    return this.fetchJson<ContentItemEntity>(`/v1/content/${id}`, {
      method: 'PUT',
      headers: updatedBy ? { 'X-Updated-By': updatedBy } : {},
      body: JSON.stringify(input),
    });
  }

  public async publishContent(id: string, reviewerId?: string): Promise<ContentItemEntity> {
    return this.fetchJson<ContentItemEntity>(`/v1/content/${id}/publish`, {
      method: 'POST',
      body: JSON.stringify({ reviewerId }),
    });
  }

  public async submitForReview(id: string): Promise<ContentItemEntity> {
    return this.fetchJson<ContentItemEntity>(`/v1/content/${id}/review`, {
      method: 'POST',
    });
  }

  public async archiveContent(id: string): Promise<ContentItemEntity> {
    return this.fetchJson<ContentItemEntity>(`/v1/content/${id}/archive`, {
      method: 'POST',
    });
  }

  public async softDeleteContent(id: string): Promise<void> {
    await this.fetchJson<void>(`/v1/content/${id}`, {
      method: 'DELETE',
    });
  }
}
