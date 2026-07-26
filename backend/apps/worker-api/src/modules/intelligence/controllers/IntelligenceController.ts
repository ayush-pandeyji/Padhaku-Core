// src/modules/intelligence/controllers/IntelligenceController.ts
import type { Context } from 'hono';
import type { AuthPrincipal } from '../../../auth/types/auth.types';
import { ValidationError, AuthenticationError } from '../../../types/errors.types';
import { sendSuccess } from '../../../utils/response.utils';
import { uploadOptionsSchema, reprocessOptionsSchema } from '../validators/intelligence.validators';
import { IntelligenceDIContainer } from '../di/IntelligenceDIContainer';
import type { IntelligenceService } from '../services/IntelligenceService';

export class IntelligenceController {
  private getIntelligenceService(c: Context): IntelligenceService {
    return IntelligenceDIContainer.getDependencies(c.env).intelligenceService;
  }

  private getPrincipal(c: Context): AuthPrincipal {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) {
      throw new AuthenticationError('Authentication required.');
    }
    return principal;
  }

  public upload = async (c: Context): Promise<Response> => {
    const principal = this.getPrincipal(c);
    const body = await c.req.parseBody();

    const file = body.file;
    if (!file || !(file instanceof File)) {
      throw new ValidationError(
        'A valid multipart "file" form field is required.',
        undefined,
        'MISSING_UPLOAD_FILE',
      );
    }

    const validatedOptions = uploadOptionsSchema.parse(body);
    const buffer = await file.arrayBuffer();

    const service = this.getIntelligenceService(c);
    const result = await service.uploadAndStartJob(
      {
        name: file.name,
        type: file.type || 'application/octet-stream',
        buffer,
      },
      validatedOptions,
      principal.userId,
    );

    return sendSuccess(c, result, 202);
  };

  public getStatus = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getIntelligenceService(c);
    const result = await service.getJobStatus(id);
    return sendSuccess(c, result, 200);
  };

  public getMetadata = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getIntelligenceService(c);
    const result = await service.getMetadata(id);
    return sendSuccess(c, result, 200);
  };

  public getQuiz = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getIntelligenceService(c);
    const result = await service.getQuiz(id);
    return sendSuccess(c, result, 200);
  };

  public getFlashcards = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getIntelligenceService(c);
    const result = await service.getFlashcards(id);
    return sendSuccess(c, result, 200);
  };

  public getNotes = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getIntelligenceService(c);
    const result = await service.getNotes(id);
    return sendSuccess(c, result, 200);
  };

  public getPyqs = async (c: Context): Promise<Response> => {
    const id = c.req.param('id') || '';
    const service = this.getIntelligenceService(c);
    const result = await service.getPyqs(id);
    return sendSuccess(c, result, 200);
  };

  public reprocess = async (c: Context): Promise<Response> => {
    const principal = this.getPrincipal(c);
    const id = c.req.param('id') || '';
    const body = await c.req.json().catch(() => ({}));
    const validatedOptions = reprocessOptionsSchema.parse(body);

    const service = this.getIntelligenceService(c);
    await service.reprocessJob(id, validatedOptions, principal.userId);
    return sendSuccess(c, { success: true }, 202);
  };

  public deleteJob = async (c: Context): Promise<Response> => {
    this.getPrincipal(c); // authenticate
    const id = c.req.param('id') || '';
    const service = this.getIntelligenceService(c);
    await service.deleteJob(id);
    return sendSuccess(c, { success: true }, 200);
  };
}
