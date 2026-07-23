import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type { ContentVersionEntity } from '../types/cms.types';

export class ContentVersionRepository extends BaseRepository<
  ContentVersionEntity,
  {
    contentId: string;
    version: number;
    title: string;
    body?: string | null;
    summary?: string | null;
    createdBy?: string | null;
  },
  Partial<ContentVersionEntity>
> {
  constructor(db: D1Database) {
    super(db, 'content_versions');
  }

  /**
   * Creates an immutable historical version snapshot.
   */
  public async createVersionSnapshot(data: {
    contentId: string;
    version: number;
    title: string;
    body?: string | null;
    summary?: string | null;
    createdBy?: string | null;
  }): Promise<ContentVersionEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO content_versions (id, content_id, version, title, body, summary, created_by, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          data.contentId,
          data.version,
          data.title,
          data.body || null,
          data.summary || null,
          data.createdBy || null,
          now,
        )
        .run();

      return {
        id,
        contentId: data.contentId,
        version: data.version,
        title: data.title,
        body: data.body || null,
        summary: data.summary || null,
        createdBy: data.createdBy || null,
        createdAt: now,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed to create version snapshot: ${error.message}`);
    }
  }

  /**
   * Retrieves version history list for a content item.
   */
  public async findVersionsByContentId(contentId: string): Promise<ContentVersionEntity[]> {
    try {
      const { results } = await this.db
        .prepare('SELECT * FROM content_versions WHERE content_id = ? ORDER BY version DESC')
        .bind(contentId)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        contentId: row.content_id as string,
        version: Number(row.version),
        title: row.title as string,
        body: (row.body as string) || null,
        summary: (row.summary as string) || null,
        createdBy: (row.created_by as string) || null,
        createdAt: row.created_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(
        `Failed to fetch version history for content '${contentId}': ${error.message}`,
      );
    }
  }
}
