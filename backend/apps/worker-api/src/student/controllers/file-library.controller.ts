import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { AuthenticationError } from '../../types/errors.types';
import { sendSuccess } from '../../utils/response.utils';
import { FileLibraryRepository } from '../repositories/file-library.repository';
import { FileLibraryService } from '../services/file-library.service';

export class FileLibraryController {
  private getService(c: Context): FileLibraryService {
    return new FileLibraryService(new FileLibraryRepository(c.env.DB));
  }

  public listFiles = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const favorite = c.req.query('favorite') === 'true' ? true : undefined;
    const pinned = c.req.query('pinned') === 'true' ? true : undefined;
    const fileType = c.req.query('fileType');

    const service = this.getService(c);
    const files = await service.listFiles(principal.userId, {
      favorite,
      pinned,
      fileType: fileType ?? undefined,
    });
    return sendSuccess(c, { files, total: files.length }, 200);
  };

  public addFile = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const body = c.get('body');
    const service = this.getService(c);
    const file = await service.addFile(principal.userId, body);
    return sendSuccess(c, { file }, 201);
  };

  public toggleFavorite = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const fileId = c.req.param('id') as string;
    const service = this.getService(c);
    const result = await service.toggleFavorite(principal.userId, fileId);
    return sendSuccess(c, result, 200);
  };

  public togglePin = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const fileId = c.req.param('id') as string;
    const service = this.getService(c);
    const result = await service.togglePin(principal.userId, fileId);
    return sendSuccess(c, result, 200);
  };

  public removeFile = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const fileId = c.req.param('id') as string;
    const service = this.getService(c);
    const result = await service.removeFile(principal.userId, fileId);
    return sendSuccess(c, result, 200);
  };
}
