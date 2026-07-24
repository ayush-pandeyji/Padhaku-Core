import type { ISearchResult } from '../interfaces/ISearchResult';

export interface SearchPagination {
  limit: number;
  offset: number;
  totalHits: number;
  hasMore: boolean;
  cursor?: string;
  nextCursor?: string;
}

/**
 * Standardized search response model sent back to the API consumers.
 */
export class SearchResponseDTO {
  public results: ISearchResult[] = [];
  public totalHits = 0;
  public latencyMs = 0; // Legacy latency mapping
  public executionTimeMs = 0; // Standardized execution time
  public cached?: boolean = false;
  
  // New standardized enterprise search fields
  public provider = '';
  public pagination!: SearchPagination;
  public metadata: Record<string, unknown> = {};
  public appliedFilters: Record<string, unknown> = {};
  public warnings: string[] = [];
  
  // Future extension placeholders
  public suggestionsPlaceholder: unknown[] = [];
  public diagnosticsPlaceholder: Record<string, unknown> = {};
  public futureSemanticScorePlaceholder?: number;
  public futureAiRecommendationsPlaceholder: unknown[] = [];

  constructor(init?: Partial<SearchResponseDTO>) {
    if (init) {
      Object.assign(this, init);
      this.totalHits = init.totalHits ?? (init.results ? init.results.length : 0);
      this.latencyMs = init.latencyMs ?? init.executionTimeMs ?? 0;
      this.executionTimeMs = init.executionTimeMs ?? init.latencyMs ?? 0;
    }
  }
}

