/**
 * Defines the strategy weights and parameters used to order search results.
 * 
 * TODO: Implement BM25 or Cosine similarity parameter bindings in Sprint 2.
 */
export interface IRankingStrategy {
  name: string;
  weights?: Record<string, number>;
  parameters?: Record<string, unknown>;
}
