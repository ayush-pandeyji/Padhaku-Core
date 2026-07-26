/**
 * Defines search index schema details and document counts.
 */
export interface ISearchIndex {
  indexName: string;
  documentCount: number;
  lastIndexedAt: string;
  schema?: Record<string, unknown>;
}
