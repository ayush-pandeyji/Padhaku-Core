import type { IRankingStrategy } from './IRankingStrategy';

/**
 * Configure pagination, limit, fuzziness, and custom ranking weights.
 * 
 * TODO: Map options to Hono request query validation limits in Sprint 2.
 */
export interface ISearchOptions {
  limit?: number;
  offset?: number;
  rankingStrategy?: IRankingStrategy;
  fuzzy?: boolean;
  cursor?: string;
}
