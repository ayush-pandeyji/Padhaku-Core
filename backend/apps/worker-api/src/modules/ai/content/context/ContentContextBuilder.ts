// src/modules/ai/content/context/ContentContextBuilder.ts
import type { ContentRequest } from '../types/ContentRequest';
import type { SearchService } from '../../../search/services/SearchService';
import type { AuthPrincipal } from '../../../../auth/types/auth.types';
import type { LoggerService } from '../../../../lib/logger/logger.service';

/**
 * Concrete implementation that uses the existing SearchService to enrich the generation
 * request with relevant search results (e.g., related notes, topics, or previous content).
 */
export class ContentContextBuilder {
  constructor(
    private readonly searchService: SearchService,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Build a context for the AI generation pipeline.
   */
  async build(
    request: ContentRequest,
    principal?: AuthPrincipal,
  ): Promise<Record<string, unknown>> {
    const context: Record<string, unknown> = {
      subject: request.subject,
      semester: request.semester ?? '',
      branch: request.branch ?? '',
      university: request.userPreferences?.university ?? 'General',
      contextSummary: '',
      relatedResults: [],
    };

    // If SearchService is present and we have a subject/topic to query, enrich context
    if (this.searchService && request.subject) {
      try {
        const dummyPrincipal: AuthPrincipal = principal ?? {
          userId: 'system-ai',
          email: 'system-ai@padhaku.co',
          roles: ['teacher'],
          permissions: [],
        };

        const searchDto = {
          query: request.subject,
          options: { limit: 3, offset: 0 },
        } as any;

        const results = await this.searchService.search(dummyPrincipal, searchDto);
        const hitList = results.results || [];

        context.relatedResults = hitList.map((r: any) => ({
          title: r.title ?? r.name ?? '',
          snippet: r.snippet ?? r.excerpt ?? '',
        }));

        context.contextSummary =
          hitList.length > 0
            ? `Found relevant reference material: ${hitList.map((r: any) => r.title || r.name).join(', ')}.`
            : `Creating fresh educational content for ${request.subject}.`;
      } catch (err) {
        this.logger.warn('ContentContextBuilder: failed to enrich context with SearchService', {
          error: err instanceof Error ? err.message : String(err),
        });
        context.contextSummary = `Generating notes for ${request.subject}.`;
      }
    } else {
      context.contextSummary = `Generating notes for ${request.subject}.`;
    }

    return context;
  }
}
