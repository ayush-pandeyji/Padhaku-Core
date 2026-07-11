import type { ContentItem, CreateContentInput } from '../types/domain/content.types';
import { NotFoundError } from '../types/errors.types';
import type { IContentRepository } from '../types/repository/content.repository.interface';

export class ContentService {
  constructor(private contentRepo: IContentRepository) {}

  /**
   * Retrieves a content item by ID. Throws NotFoundError if missing.
   */
  public async getContentById(id: string): Promise<ContentItem> {
    const item = await this.contentRepo.findById(id);
    if (!item) {
      throw new NotFoundError(`Content item with ID ${id} does not exist.`, 'CONTENT_NOT_FOUND');
    }
    return item;
  }

  /**
   * Creates a new content item.
   */
  public async createContent(input: CreateContentInput): Promise<ContentItem> {
    // Perform business rules validation (e.g. check for profanity, duplicate titles, etc.)
    return await this.contentRepo.create(input);
  }

  /**
   * Transitions a content item's status to published.
   */
  public async publishContent(id: string): Promise<ContentItem> {
    const item = await this.getContentById(id);
    if (item.status === 'published') {
      return item;
    }
    return await this.contentRepo.updateStatus(id, 'published');
  }
}
