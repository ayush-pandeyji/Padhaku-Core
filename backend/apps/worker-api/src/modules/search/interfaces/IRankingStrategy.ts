/**
 * Defines the strategy weights and parameters used to order search results.
 */
export interface IRankingStrategy {
  name: string;
  weights?: Record<string, number>;
  parameters?: Record<string, unknown>;
}
