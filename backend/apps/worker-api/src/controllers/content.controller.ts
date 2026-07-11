import type { Context } from 'hono';
import type { ContentService } from '../services/content.service';
import type { CreateContentInput } from '../types/domain/content.types';
import { ValidationError } from '../types/errors.types';

export class ContentController {
  constructor(private contentService: ContentService) {}

  /**
   * GET /v1/content/:id
   */
  public getContent = async (c: Context) => {
    const id = c.req.param('id');
    if (!id) {
      throw new ValidationError('ID parameter is required', [
        { field: 'id', message: 'Missing parameter' },
      ]);
    }
    const item = await this.contentService.getContentById(id);
    return c.json({ data: item }, 200);
  };

  /**
   * POST /v1/content
   */
  public createContent = async (c: Context) => {
    // Extracted and validated body stored by validation middleware
    const body = c.get('body') as CreateContentInput;
    const item = await this.contentService.createContent(body);
    return c.json({ data: item }, 201);
  };

  /**
   * POST /v1/content/:id/publish
   */
  public publishContent = async (c: Context) => {
    const id = c.req.param('id');
    if (!id) {
      throw new ValidationError('ID parameter is required', [
        { field: 'id', message: 'Missing parameter' },
      ]);
    }
    const item = await this.contentService.publishContent(id);
    return c.json({ data: item }, 200);
  };
}
