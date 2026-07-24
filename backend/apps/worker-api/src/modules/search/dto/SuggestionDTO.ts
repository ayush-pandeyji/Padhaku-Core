import type { ISearchSuggestion } from '../interfaces/ISearchSuggestion';

/**
 * Data transfer object wrapping query auto-completion results.
 * 
 * TODO: Add caching layers mapping in Sprint 2.
 */
export class SuggestionDTO {
  public suggestions!: ISearchSuggestion[];
  public term!: string;
}
