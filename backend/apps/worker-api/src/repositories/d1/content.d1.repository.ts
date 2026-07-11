import type { ContentItem, CreateContentInput } from '../../types/domain/content.types';
import type { IContentRepository } from '../../types/repository/content.repository.interface';

/**
 * Concrete implementation of the content repository utilizing Cloudflare D1 (SQLite).
 */
export class D1ContentRepository implements IContentRepository {
  constructor(private db: D1Database) {}

  public async findById(id: string): Promise<ContentItem | null> {
    try {
      const result = await this.db
        .prepare('SELECT * FROM content_items WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!result) return null;

      return {
        id: result.id as string,
        title: result.title as string,
        body: result.body as string,
        status: result.status as ContentItem['status'],
        createdAt: result.created_at as string,
        updatedAt: result.updated_at as string,
      };
    } catch (err) {
      const error = err as Error;
      throw new Error(`Database select failure: ${error.message}`);
    }
  }

  public async create(data: CreateContentInput): Promise<ContentItem> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const item: ContentItem = {
      id,
      title: data.title,
      body: data.body,
      status: 'draft',
      createdAt: now,
      updatedAt: now,
    };

    try {
      await this.db
        .prepare(
          'INSERT INTO content_items (id, title, body, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        )
        .bind(item.id, item.title, item.body, item.status, item.createdAt, item.updatedAt)
        .run();

      return item;
    } catch (err) {
      const error = err as Error;
      throw new Error(`Database insert failure: ${error.message}`);
    }
  }

  public async updateStatus(id: string, status: ContentItem['status']): Promise<ContentItem> {
    const now = new Date().toISOString();
    try {
      const result = await this.db
        .prepare('UPDATE content_items SET status = ?, updated_at = ? WHERE id = ?')
        .bind(status, now, id)
        .run();

      if (result.meta.changes === 0) {
        throw new Error(`Content item with ID ${id} not found in database.`);
      }

      const updated = await this.findById(id);
      if (!updated) {
        throw new Error(`Content item with ID ${id} was not found after update verification.`);
      }

      return updated;
    } catch (err) {
      const error = err as Error;
      throw new Error(`Database update failure: ${error.message}`);
    }
  }
}
