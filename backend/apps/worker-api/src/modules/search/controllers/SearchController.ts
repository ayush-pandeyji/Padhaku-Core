import type { Context } from 'hono';
import type { AuthPrincipal } from '../../../auth/types/auth.types';
import { AuthenticationError } from '../../../types/errors.types';
import { sendSuccess } from '../../../utils/response.utils';
import { SearchRequestDTO } from '../dto/SearchRequestDTO';
import type { ISearchProvider } from '../interfaces/ISearchProvider';
import { SearchRepository } from '../repositories/SearchRepository';
import { SearchService } from '../services/SearchService';

/**
 * Controller exposing standard REST actions for query, auto-completion, and indexing.
 * 
 * TODO: Map query limits to platform variables configuration in Sprint 2.
 */
export class SearchController {
  constructor(private readonly provider: ISearchProvider) {}

  private getService(c: Context): SearchService {
    const repo = new SearchRepository(c.env.DB);
    return new SearchService(repo, this.provider);
  }

  private getPrincipal(c: Context): AuthPrincipal {
    const principal = c.get('principal') as AuthPrincipal | undefined;
    if (!principal) throw new AuthenticationError('Authentication required.');
    return principal;
  }

  public search = async (c: Context): Promise<Response> => {
    const principal = this.getPrincipal(c);
    const body = c.get('body') as {
      query: string;
      entityTypes?: string[];
      limit?: number;
      offset?: number;
    };
    const service = this.getService(c);

    const dto = new SearchRequestDTO();
    dto.query = body.query;
    dto.filters = { entityTypes: body.entityTypes };
    dto.options = { limit: body.limit, offset: body.offset };

    const results = await service.search(principal, dto);
    return sendSuccess(c, results, 200);
  };

  public suggestions = async (c: Context): Promise<Response> => {
    const term = c.req.query('q') || '';
    const service = this.getService(c);
    const suggestions = await service.getSuggestions(term);
    return sendSuccess(c, suggestions, 200);
  };
}
