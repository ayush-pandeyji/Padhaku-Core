import type { SuggestionConfiguration } from './SuggestionConfiguration';

/**
 * Execution context carrying search metadata, client profile, and suggestion configs.
 */
export interface SuggestionContext {
  userId?: string;
  role?: string;
  platform: string;
  language: string;
  branch?: string;
  semester?: number;
  subject?: string;
  previousSearches?: string[];
  configuration: SuggestionConfiguration;
}
