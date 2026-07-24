// src/modules/ai/content/context/ContentContextBuilder.ts
import type { ContentRequest } from '../types/ContentRequest';
import type { SearchService } from '../../../search/services/SearchService';
import type { AuthPrincipal } from '../../../auth/types/auth.types';
import { injectable, inject } from 'tsyringe';

/**
 * Interface for building a content generation context based on the incoming request.
 * The context may include related search results, user preferences, and configuration data.
 */
export interface IContentContextBuilder {
  /**
   * Build a context object for the given content request.
   * @param principal - The authenticated user principal.
   * @param request - The content generation request DTO.
   * @returns An object containing data that will be fed to the prompt template.
   */
  buildContext(principal: AuthPrincipal, request: ContentRequest): Promise<Record<string, unknown>>;
}

/**
 * Concrete implementation that uses the existing SearchService to enrich the generation
 * request with relevant search results (e.g., related notes, topics, or previous content).
 * This keeps the content generation pipeline loosely coupled to the search domain.
 */
@injectable()
export class ContentContextBuilder implements IContentContextBuilder {
  constructor(
    @inject('SearchService') private readonly searchService: SearchService,
  ) {}

  /**
   * Build a context for the AI generation pipeline.
   * It performs the following steps:
   *   1. Resolve the user's preferences from the request (e.g., keywords, tags).
   *   2. Execute a lightweight search query to fetch related content.
   *   3. Assemble a plain‑object context that can be interpolated into prompt templates.
   */
  async buildContext(principal: AuthPrincipal, request: ContentRequest): Promise<Record<string, unknown>> {
    // Basic context: request metadata
    const context: Record<string, unknown> = {
      requestId: request.requestId ?? crypto.randomUUID(),
      contentType: request.contentType,
      topic: request.topic ?? '',
      keywords: request.keywords ?? [],
      language: request.language ?? 'en',
    };

    // If the request includes a `referenceQuery`, use SearchService to retrieve related items.
    if (request.referenceQuery && request.referenceQuery.trim().length > 0) {
      try {
        const searchDto = {
          query: request.referenceQuery,
          // minimal options – we only need top 5 results for context
          options: { limit: 5, offset: 0 },
        } as any; // Cast to any to avoid requiring the full SearchRequestDTO shape here.
        const results = await this.searchService.search(principal, searchDto);
        context.relatedResults = (results as any).results?.map((r: any) => ({
          title: r.title ?? r.name ?? '',
          snippet: r.snippet ?? r.excerpt ?? '',
        })) ?? [];
      } catch (err) {
        // Swallow errors – context enrichment is non‑critical. Log for debugging.
        const logger = (global as any).logger;
        if (logger && typeof logger.warn === 'function') {
          logger.warn('ContentContextBuilder: failed to fetch reference results', { error: (err as Error).message });
        } else {
          console.warn('ContentContextBuilder: failed to fetch reference results', err);
        }
        context.relatedResults = [];
      }
    } else {
      context.relatedResults = [];
    }

    return context;
  }
}
