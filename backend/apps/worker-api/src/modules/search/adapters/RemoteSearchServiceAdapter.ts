import type { Fetcher } from '@cloudflare/workers-types';
import type { ISearchService } from '../services/ISearchService';
import type { AuthPrincipal } from '../../../auth/types/auth.types';
import type { SearchRequestDTO } from '../dto/SearchRequestDTO';
import type { SearchResponseDTO } from '../dto/SearchResponseDTO';
import type { SuggestionDTO } from '../dto/SuggestionDTO';
import type { RecentSearchDTO } from '../dto/RecentSearchDTO';
import type { TrendingSearchDTO } from '../dto/TrendingSearchDTO';

export class RemoteSearchServiceAdapter implements ISearchService {
  constructor(private readonly fetcher: Fetcher) {}

  private async fetchJson<T>(path: string, options: RequestInit = {}): Promise<T> {
    const res = await this.fetcher.fetch(`http://search-service${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    if (!res.ok) {
      throw new Error(`RemoteSearchService error: ${res.statusText}`);
    }
    const body = (await res.json()) as any;
    // Handle standard response wrapping
    if (body && typeof body === 'object' && 'data' in body) {
      return body.data as T;
    }
    return body as T;
  }

  public async search(principal: AuthPrincipal, dto: SearchRequestDTO): Promise<SearchResponseDTO> {
    return this.fetchJson<SearchResponseDTO>('/v1/search', {
      method: 'POST',
      body: JSON.stringify({ ...dto, principal }),
    });
  }

  public async searchEntity(
    principal: AuthPrincipal,
    entity: string,
    dto: SearchRequestDTO,
  ): Promise<SearchResponseDTO> {
    return this.fetchJson<SearchResponseDTO>(`/v1/search/entity/${entity}`, {
      method: 'POST',
      body: JSON.stringify({ ...dto, principal }),
    });
  }

  public async getSuggestions(term: string): Promise<SuggestionDTO> {
    return this.fetchJson<SuggestionDTO>(`/v1/search/suggestions?q=${encodeURIComponent(term)}`);
  }

  public async searchTrending(limit: number): Promise<TrendingSearchDTO[]> {
    return this.fetchJson<TrendingSearchDTO[]>(`/v1/search/trending?limit=${limit}`);
  }

  public async searchRecent(userId: string, limit: number): Promise<RecentSearchDTO[]> {
    return this.fetchJson<RecentSearchDTO[]>(`/v1/search/recent?limit=${limit}`, {
      headers: { 'X-User-Id': userId },
    });
  }

  public async healthCheck(): Promise<boolean> {
    try {
      const res = await this.fetchJson<{ status: string }>('/v1/search/health');
      return res && (res.status === 'healthy' || (res as any).status === 'ok');
    } catch {
      return false;
    }
  }

  public async reindexEntity(entityType: string, entityId: string): Promise<void> {
    await this.fetchJson<void>('/v1/search/reindex', {
      method: 'POST',
      body: JSON.stringify({ entityType, entityId }),
    });
  }

  public async rebuildIndex(): Promise<void> {
    await this.fetchJson<void>('/v1/search/rebuild', {
      method: 'POST',
    });
  }
}
