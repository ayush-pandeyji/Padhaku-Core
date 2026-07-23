import type { Context } from 'hono';
import type { AuthPrincipal } from '../../auth/types/auth.types';
import { AuthenticationError } from '../../types/errors.types';
import { sendSuccess } from '../../utils/response.utils';
import { NotesRepository } from '../repositories/notes.repository';
import { NotesService } from '../services/notes.service';

export class NotesController {
  private getService(c: Context): NotesService {
    return new NotesService(new NotesRepository(c.env.DB));
  }

  public listNotes = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const archived = c.req.query('archived') === 'true';
    const pinned = c.req.query('pinned') === 'true' ? true : undefined;
    const tag = c.req.query('tag');

    const service = this.getService(c);
    const notes = await service.listNotes(principal.userId, {
      archived,
      pinned,
      tag: tag ?? undefined,
    });
    return sendSuccess(c, { notes, total: notes.length }, 200);
  };

  public createNote = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const body = c.get('body');
    const service = this.getService(c);
    const note = await service.createNote(principal.userId, body);
    return sendSuccess(c, { note }, 201);
  };

  public getNote = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const noteId = c.req.param('id') as string;
    const service = this.getService(c);
    const note = await service.getNote(principal.userId, noteId);
    return sendSuccess(c, { note }, 200);
  };

  public updateNote = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const noteId = c.req.param('id') as string;
    const body = c.get('body');
    const service = this.getService(c);
    const note = await service.updateNote(principal.userId, noteId, body);
    return sendSuccess(c, { note }, 200);
  };

  public deleteNote = async (c: Context): Promise<Response> => {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');

    const noteId = c.req.param('id') as string;
    const service = this.getService(c);
    const result = await service.deleteNote(principal.userId, noteId);
    return sendSuccess(c, result, 200);
  };
}
