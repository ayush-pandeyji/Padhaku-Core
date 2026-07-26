import type { IRankingStrategy } from './IRankingStrategy';

/**
 * Configure pagination, limit, fuzziness, and custom ranking weights.
 */
export interface ISearchOptions {
  limit?: number;
  offset?: number;
  rankingStrategy?: IRankingStrategy;
  fuzzy?: boolean;
  cursor?: string;
}
