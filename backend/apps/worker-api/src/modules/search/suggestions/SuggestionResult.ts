import type { SuggestionItem } from './SuggestionTypes';

/**
 * Standard recommendation output returned by the Suggestions Engine.
 */
export interface SuggestionResult {
  term: string;
  suggestions: SuggestionItem[];
  latencyMs: number;
}
