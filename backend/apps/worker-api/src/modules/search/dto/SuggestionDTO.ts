import type { ISearchSuggestion } from '../interfaces/ISearchSuggestion';

/**
 * Data transfer object wrapping query auto-completion results.
 */
export class SuggestionDTO {
  public suggestions!: ISearchSuggestion[];
  public term!: string;
}
