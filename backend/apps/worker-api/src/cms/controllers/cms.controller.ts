import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { sendPaginated, sendSuccess } from '../../utils/response.utils';
import { ContentVersionRepository } from '../repositories/content-version.repository';
import { ContentRepository } from '../repositories/content.repository';
import { CmsService } from '../services/cms.service';
import { ICmsService } from '../services/ICmsService';
import { RemoteCmsServiceAdapter } from '../adapters/RemoteCmsServiceAdapter';
import type { ContentQueryFilters, ContentType } from '../types/cms.types';

export class CmsController {
  private getCmsService(c: Context): ICmsService {
    if (c.env?.CMS_SERVICE) {
      return new RemoteCmsServiceAdapter(c.env.CMS_SERVICE);
    }
    const contentRepo = new ContentRepository(c.env.DB);
    const versionRepo = new ContentVersionRepository(c.env.DB);
    return new CmsService(contentRepo, versionRepo);
  }

  public createContent = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    const body = c.get('body') as {
      title: string;
      contentType: ContentType;
      summary?: string;
      body?: string;
      platformId?: string;
      subjectId?: string;
      branchId?: string;
      tags?: string[];
      searchMetadata?: Record<string, unknown>;
      aiMetadata?: Record<string, unknown>;
      scheduledAt?: string;
    };

    const service = this.getCmsService(c);
    const created = await service.createContent(body, principal?.userId);
    return sendSuccess(c, { content: created }, 201);
  };

  public getContentList = async (c: Context): Promise<Response> => {
    const query = c.req.query();
    const filters: ContentQueryFilters = {
      contentType: query.contentType as ContentType,
      status: query.status as ContentQueryFilters['status'],
      subjectId: query.subjectId,
      platformId: query.platformId,
      branchId: query.branchId,
      tag: query.tag,
      page: query.page ? Number.parseInt(query.page, 10) : 1,
      limit: query.limit ? Number.parseInt(query.limit, 10) : 10,
    };

    const service = this.getCmsService(c);
    const { items, total } = await service.queryContent(filters);
    return sendPaginated(c, items, filters.page || 1, filters.limit || 10, total);
  };

  public getContentById = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getCmsService(c);
    const content = await service.getContentById(id);
    return sendSuccess(c, { content }, 200);
  };

  public searchContent = async (c: Context): Promise<Response> => {
    const q = c.req.query('q') || '';
    const query = c.req.query();
    const filters: ContentQueryFilters = {
      contentType: query.contentType as ContentType,
      status: query.status as ContentQueryFilters['status'],
      page: query.page ? Number.parseInt(query.page, 10) : 1,
      limit: query.limit ? Number.parseInt(query.limit, 10) : 10,
    };

    const service = this.getCmsService(c);
    const { items, total } = await service.searchContent(q, filters);
    return sendPaginated(c, items, filters.page || 1, filters.limit || 10, total);
  };

  public updateContent = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const principal = c.get('principal') as AuthPrincipal | undefined;
    const body = c.get('body') as {
      title?: string;
      summary?: string;
      body?: string;
      tags?: string[];
      searchMetadata?: Record<string, unknown>;
      aiMetadata?: Record<string, unknown>;
    };

    const service = this.getCmsService(c);
    const updated = await service.updateContent(id, body, principal?.userId);
    return sendSuccess(c, { content: updated }, 200);
  };

  public deleteContent = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getCmsService(c);
    await service.softDeleteContent(id);
    return sendSuccess(c, { message: `Content item '${id}' deleted successfully.` }, 200);
  };

  public publishContent = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const principal = c.get('principal') as AuthPrincipal | undefined;
    const service = this.getCmsService(c);
    const published = await service.publishContent(id, principal?.userId);
    return sendSuccess(
      c,
      { content: published, message: `Content '${id}' published successfully.` },
      200,
    );
  };

  public reviewContent = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getCmsService(c);
    const inReview = await service.submitForReview(id);
    return sendSuccess(
      c,
      { content: inReview, message: `Content '${id}' submitted for editorial review.` },
      200,
    );
  };

  public archiveContent = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getCmsService(c);
    const archived = await service.archiveContent(id);
    return sendSuccess(
      c,
      { content: archived, message: `Content '${id}' archived successfully.` },
      200,
    );
  };
}
