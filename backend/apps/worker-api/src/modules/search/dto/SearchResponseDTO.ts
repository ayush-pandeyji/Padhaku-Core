import type { ISearchResult } from '../interfaces/ISearchResult';

/**
 * Standardized search response model sent back to the API consumers.
 * 
 * TODO: Setup highlight parsing helper in Sprint 2.
 */
export class SearchResponseDTO {
  public results!: ISearchResult[];
  public totalHits!: number;
  public latencyMs!: number;
  public cached?: boolean;
}
