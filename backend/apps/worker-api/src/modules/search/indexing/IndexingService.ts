import type { ISearchProvider } from '../interfaces/ISearchProvider';
import type { SearchDocument } from '../models/SearchDocument';

/**
 * Handles batch and incremental index operations.
 * Delegates document ingestion and removal to configured ISearchProvider.
 */
export class IndexingService {
  constructor(private readonly provider: ISearchProvider) {}

  public async syncDocument(
    indexName: string,
    documentId: string,
    data: Record<string, unknown>,
  ): Promise<void> {
    if (this.provider.indexDocument) {
      await this.provider.indexDocument(indexName, documentId, data);
    } else {
      await this.provider.index({
        id: documentId,
        entityType: indexName,
        entityId: documentId,
        platformId: 'default',
        title: String(data.title || ''),
        content: String(data.content || ''),
        searchableContent: String(data.content || ''),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  }

  public async removeDocument(indexName: string, documentId: string): Promise<void> {
    if (this.provider.deleteDocument) {
      await this.provider.deleteDocument(indexName, documentId);
    } else {
      await this.provider.delete(documentId);
    }
  }

  public async indexSearchDocument(doc: SearchDocument): Promise<void> {
    await this.provider.index(doc);
  }

  public async bulkIndexSearchDocuments(docs: SearchDocument[]): Promise<void> {
    await this.provider.bulkIndex(docs);
  }
}
