import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type {
  ContentItemEntity,
  ContentQueryFilters,
  ContentStatus,
  ContentType,
  ContentWithDetails,
} from '../types/cms.types';

export class ContentRepository extends BaseRepository<
  ContentItemEntity,
  {
    title: string;
    slug: string;
    contentType: ContentType;
    body?: string | null;
    summary?: string | null;
    platformId?: string | null;
    subjectId?: string | null;
    branchId?: string | null;
    authorId?: string | null;
    tags?: string[] | null;
    searchMetadata?: Record<string, unknown> | null;
    aiMetadata?: Record<string, unknown> | null;
  },
  Partial<ContentItemEntity>
> {
  constructor(db: D1Database) {
    super(db, 'content_items');
  }

  /**
   * Creates a new polymorphic content item.
   */
  public async createContentItem(data: {
    title: string;
    slug: string;
    contentType: ContentType;
    body?: string | null;
    summary?: string | null;
    platformId?: string | null;
    subjectId?: string | null;
    branchId?: string | null;
    authorId?: string | null;
    tags?: string[] | null;
    searchMetadata?: Record<string, unknown> | null;
    aiMetadata?: Record<string, unknown> | null;
  }): Promise<ContentItemEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    const tagsJson = data.tags ? JSON.stringify(data.tags) : null;
    const searchJson = data.searchMetadata ? JSON.stringify(data.searchMetadata) : null;
    const aiJson = data.aiMetadata ? JSON.stringify(data.aiMetadata) : null;

    try {
      await this.db
        .prepare(
          `INSERT INTO content_items 
           (id, platform_id, subject_id, branch_id, title, slug, content_type, status, summary, body, version, author_id, tags, search_metadata, ai_metadata, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, 'draft', ?, ?, 1, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          data.platformId || null,
          data.subjectId || null,
          data.branchId || null,
          data.title,
          data.slug,
          data.contentType,
          data.summary || null,
          data.body || null,
          data.authorId || null,
          tagsJson,
          searchJson,
          aiJson,
          now,
          now,
        )
        .run();

      const created = await this.findContentById(id);
      if (!created) {
        throw new Error('Content creation verification failed');
      }

      return created;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to create content item: ${error.message}`);
    }
  }

  /**
   * Finds content item by ID with full version history and relationship graphs.
   */
  public async findContentById(id: string): Promise<ContentWithDetails | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM content_items WHERE id = ? AND deleted_at IS NULL')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;

      const item = this.mapRowToContent(row);

      // Fetch version history
      const { results: versionRows } = await this.db
        .prepare('SELECT * FROM content_versions WHERE content_id = ? ORDER BY version DESC')
        .bind(id)
        .all<Record<string, unknown>>();

      const versions = (versionRows || []).map((vr) => ({
        id: vr.id as string,
        contentId: vr.content_id as string,
        version: Number(vr.version),
        title: vr.title as string,
        body: (vr.body as string) || null,
        summary: (vr.summary as string) || null,
        createdBy: (vr.created_by as string) || null,
        createdAt: vr.created_at as string,
      }));

      return { ...item, versions };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to fetch content item '${id}': ${error.message}`);
    }
  }

  /**
   * Queries content items with multi-column filtering and offset pagination.
   */
  public async queryContent(
    filters: ContentQueryFilters,
  ): Promise<{ items: ContentItemEntity[]; total: number }> {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    try {
      let whereClause = 'WHERE deleted_at IS NULL';
      const bindings: unknown[] = [];

      if (filters.contentType) {
        whereClause += ' AND content_type = ?';
        bindings.push(filters.contentType);
      }
      if (filters.status) {
        whereClause += ' AND status = ?';
        bindings.push(filters.status);
      }
      if (filters.subjectId) {
        whereClause += ' AND subject_id = ?';
        bindings.push(filters.subjectId);
      }
      if (filters.platformId) {
        whereClause += ' AND platform_id = ?';
        bindings.push(filters.platformId);
      }
      if (filters.branchId) {
        whereClause += ' AND branch_id = ?';
        bindings.push(filters.branchId);
      }
      if (filters.tag) {
        whereClause += ' AND tags LIKE ?';
        bindings.push(`%"${filters.tag}"%`);
      }

      // Count query
      const countStmt = this.db
        .prepare(`SELECT COUNT(*) as total FROM content_items ${whereClause}`)
        .bind(...bindings);
      const countRes = await countStmt.first<{ total: number }>();
      const total = countRes?.total || 0;

      // Select data query
      const dataQuery = `SELECT * FROM content_items ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`;
      const dataStmt = this.db.prepare(dataQuery).bind(...bindings, limit, offset);
      const { results } = await dataStmt.all<Record<string, unknown>>();

      const items = (results || []).map((row) => this.mapRowToContent(row));
      return { items, total };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to query content items: ${error.message}`);
    }
  }

  /**
   * Performs full-text keyword search across content items title, summary, and tags.
   */
  public async searchContent(
    q: string,
    filters?: ContentQueryFilters,
  ): Promise<{ items: ContentItemEntity[]; total: number }> {
    const page = filters?.page || 1;
    const limit = filters?.limit || 10;
    const offset = (page - 1) * limit;

    try {
      let whereClause =
        'WHERE deleted_at IS NULL AND (title LIKE ? OR summary LIKE ? OR tags LIKE ?)';
      const keywordPattern = `%${q}%`;
      const bindings: unknown[] = [keywordPattern, keywordPattern, keywordPattern];

      if (filters?.contentType) {
        whereClause += ' AND content_type = ?';
        bindings.push(filters.contentType);
      }
      if (filters?.status) {
        whereClause += ' AND status = ?';
        bindings.push(filters.status);
      }

      // Count query
      const countRes = await this.db
        .prepare(`SELECT COUNT(*) as total FROM content_items ${whereClause}`)
        .bind(...bindings)
        .first<{ total: number }>();

      const total = countRes?.total || 0;

      // Search results query
      const dataQuery = `SELECT * FROM content_items ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`;
      const { results } = await this.db
        .prepare(dataQuery)
        .bind(...bindings, limit, offset)
        .all<Record<string, unknown>>();

      const items = (results || []).map((row) => this.mapRowToContent(row));
      return { items, total };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to search content: ${error.message}`);
    }
  }

  /**
   * Updates content item details and increments version counter.
   */
  public async updateContentItem(
    id: string,
    data: {
      title?: string;
      body?: string | null;
      summary?: string | null;
      tags?: string[] | null;
      searchMetadata?: Record<string, unknown> | null;
      aiMetadata?: Record<string, unknown> | null;
    },
  ): Promise<ContentItemEntity | null> {
    const now = new Date().toISOString();
    try {
      const current = await this.findContentById(id);
      if (!current) return null;

      const newVersion = current.version + 1;
      const updates: string[] = ['version = ?', 'updated_at = ?'];
      const bindings: unknown[] = [newVersion, now];

      if (data.title !== undefined) {
        updates.push('title = ?');
        bindings.push(data.title);
      }
      if (data.body !== undefined) {
        updates.push('body = ?');
        bindings.push(data.body);
      }
      if (data.summary !== undefined) {
        updates.push('summary = ?');
        bindings.push(data.summary);
      }
      if (data.tags !== undefined) {
        updates.push('tags = ?');
        bindings.push(data.tags ? JSON.stringify(data.tags) : null);
      }
      if (data.searchMetadata !== undefined) {
        updates.push('search_metadata = ?');
        bindings.push(data.searchMetadata ? JSON.stringify(data.searchMetadata) : null);
      }
      if (data.aiMetadata !== undefined) {
        updates.push('ai_metadata = ?');
        bindings.push(data.aiMetadata ? JSON.stringify(data.aiMetadata) : null);
      }

      bindings.push(id);

      await this.db
        .prepare(
          `UPDATE content_items SET ${updates.join(', ')} WHERE id = ? AND deleted_at IS NULL`,
        )
        .bind(...bindings)
        .run();

      return await this.findContentById(id);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to update content item '${id}': ${error.message}`);
    }
  }

  /**
   * Updates workflow status (`draft`, `in_review`, `published`, `archived`).
   */
  public async updateWorkflowStatus(
    id: string,
    status: ContentStatus,
    reviewerId?: string,
  ): Promise<ContentItemEntity | null> {
    const now = new Date().toISOString();
    try {
      const updates = ['status = ?', 'updated_at = ?'];
      const bindings: unknown[] = [status, now];

      if (status === 'published') {
        updates.push('published_at = ?');
        bindings.push(now);
      }

      if (reviewerId) {
        updates.push('reviewer_id = ?');
        bindings.push(reviewerId);
      }

      bindings.push(id);

      await this.db
        .prepare(
          `UPDATE content_items SET ${updates.join(', ')} WHERE id = ? AND deleted_at IS NULL`,
        )
        .bind(...bindings)
        .run();

      return await this.findContentById(id);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(
        `Failed updating workflow status for content '${id}': ${error.message}`,
      );
    }
  }

  /**
   * Soft deletes a content item (`deleted_at = now()`).
   */
  public async softDeleteContent(id: string): Promise<boolean> {
    const now = new Date().toISOString();
    try {
      const result = await this.db
        .prepare(
          'UPDATE content_items SET deleted_at = ?, updated_at = ? WHERE id = ? AND deleted_at IS NULL',
        )
        .bind(now, now, id)
        .run();

      return result.meta.changes > 0;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed soft deleting content '${id}': ${error.message}`);
    }
  }

  private mapRowToContent(row: Record<string, unknown>): ContentItemEntity {
    let tags: string[] | null = null;
    let searchMetadata: Record<string, unknown> | null = null;
    let aiMetadata: Record<string, unknown> | null = null;

    if (typeof row.tags === 'string' && row.tags) {
      try {
        tags = JSON.parse(row.tags);
      } catch {
        tags = null;
      }
    }
    if (typeof row.search_metadata === 'string' && row.search_metadata) {
      try {
        searchMetadata = JSON.parse(row.search_metadata);
      } catch {
        searchMetadata = null;
      }
    }
    if (typeof row.ai_metadata === 'string' && row.ai_metadata) {
      try {
        aiMetadata = JSON.parse(row.ai_metadata);
      } catch {
        aiMetadata = null;
      }
    }

    return {
      id: row.id as string,
      platformId: (row.platform_id as string) || null,
      subjectId: (row.subject_id as string) || null,
      branchId: (row.branch_id as string) || null,
      title: row.title as string,
      slug: row.slug as string,
      contentType: row.content_type as ContentType,
      status: row.status as ContentStatus,
      summary: (row.summary as string) || null,
      body: (row.body as string) || null,
      version: Number(row.version || 1),
      parentId: (row.parent_id as string) || null,
      authorId: (row.author_id as string) || null,
      reviewerId: (row.reviewer_id as string) || null,
      tags,
      searchMetadata,
      aiMetadata,
      scheduledAt: (row.scheduled_at as string) || null,
      publishedAt: (row.published_at as string) || null,
      deletedAt: (row.deleted_at as string) || null,
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
