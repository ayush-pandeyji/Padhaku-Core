import type { ISearchProvider } from '../interfaces/ISearchProvider';

/**
 * Handles batch and incremental index operations.
 * 
 * TODO: Integrate incremental listeners mapping on database tables in Sprint 2.
 */
export class IndexingService {
  constructor(private readonly provider: ISearchProvider) {}

  public async syncDocument(
    indexName: string,
    documentId: string,
    data: Record<string, unknown>,
  ): Promise<void> {
    // TODO: Perform insert or update indexing operations
    await this.provider.indexDocument(indexName, documentId, data);
  }

  public async removeDocument(indexName: string, documentId: string): Promise<void> {
    // TODO: Perform document removal operations from index
    await this.provider.deleteDocument(indexName, documentId);
  }
}
