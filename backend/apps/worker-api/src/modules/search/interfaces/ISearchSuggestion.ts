/**
 * Defines a query auto-completion suggestion.
 */
export interface ISearchSuggestion {
  text: string;
  score: number;
  highlightedText?: string;
}
