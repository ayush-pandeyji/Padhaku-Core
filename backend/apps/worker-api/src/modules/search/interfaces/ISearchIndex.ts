/**
 * Defines search index schema details and document counts.
 * 
 * TODO: Implement index state synchronization checks in Sprint 2.
 */
export interface ISearchIndex {
  indexName: string;
  documentCount: number;
  lastIndexedAt: string;
  schema?: Record<string, unknown>;
}
