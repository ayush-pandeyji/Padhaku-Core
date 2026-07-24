/**
 * Standard recommendation/autocomplete suggestion type.
 */
export interface SuggestionItem {
  text: string;
  type: 'autocomplete' | 'recent' | 'trending' | 'popular' | 'entity' | 'subject' | 'teacher';
  score?: number;
  highlightedText?: string;
  payload?: Record<string, any>;
}
