/**
 * Defines a query auto-completion suggestion.
 * 
 * TODO: Integrate suggestions with trie-based prefix searching in Sprint 2.
 */
export interface ISearchSuggestion {
  text: string;
  score: number;
  highlightedText?: string;
}
