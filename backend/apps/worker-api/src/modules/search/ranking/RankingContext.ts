import type { RankingConfiguration } from './RankingConfiguration';

/**
 * Execution context carrying search metadata, client profile, and configs.
 */
export interface RankingContext {
  query: string;
  userRole?: string;
  platform?: string;
  filters?: Record<string, unknown>;
  language?: string;
  requestedEntity?: string;
  searchTimestamp: number;
  configuration: RankingConfiguration;

  // Personalization & historical behavioral placeholders
  personalizationPlaceholder?: Record<string, unknown>;
  learningHistoryPlaceholder?: unknown[];
}
