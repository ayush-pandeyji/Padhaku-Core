import type { SuggestionItem } from './SuggestionTypes';
import type { SuggestionContext } from './SuggestionContext';
import type { SuggestionRepository } from './SuggestionRepository';

/**
 * Trending engine identifying popular searches grouped by period, platform, and academic context.
 */
export class TrendingEngine {
  constructor(private readonly repo: SuggestionRepository) {}

  /**
   * Evaluates and compiles platform and subject specific trending keywords.
   */
  public async getTrending(context: SuggestionContext, limit = 5): Promise<SuggestionItem[]> {
    if (!context.configuration.enableTrending) {
      return [];
    }

    const raw = await this.repo.getTrendingQueries(limit);
    const suggestions: SuggestionItem[] = [];

    for (const item of raw) {
      const queryText = (item.query || item.text || '').trim();
      if (!queryText) continue;

      // Platform-specific filter
      if (item.platformId && item.platformId !== context.platform) {
        continue;
      }

      // Subject-specific filter
      if (
        context.subject &&
        item.subject &&
        item.subject.toLowerCase() !== context.subject.toLowerCase()
      ) {
        continue;
      }

      suggestions.push({
        text: queryText,
        type: 'trending',
        score: item.score || 1.0,
        payload: {
          period: item.period || 'daily', // daily, weekly, monthly
          platformId: item.platformId || context.platform,
        },
      });
    }

    // Future organization-specific placeholder hook
    // Future AI trend prediction placeholder hook

    return suggestions;
  }
}
