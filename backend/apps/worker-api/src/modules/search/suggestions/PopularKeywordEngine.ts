import type { SuggestionItem } from './SuggestionTypes';
import type { SuggestionContext } from './SuggestionContext';
import type { SuggestionRepository } from './SuggestionRepository';

/**
 * Identifies and scores popular keywords using growth rates, success metrics, and age-decay weights.
 */
export class PopularKeywordEngine {
  constructor(private readonly repo: SuggestionRepository) {}

  /**
   * Evaluates popular keywords based on search volumes, success rates, and decay parameters.
   */
  public async getPopular(context: SuggestionContext, limit = 5): Promise<SuggestionItem[]> {
    if (!context.configuration.enablePopular) {
      return [];
    }

    const raw = await this.repo.getTrendingQueries(limit);
    const suggestions: SuggestionItem[] = [];

    for (const item of raw) {
      const queryText = (item.query || item.text || '').trim();
      if (!queryText) continue;

      const frequency = Number(item.frequency || 1);
      const successCount = Number(item.successCount || 1);
      const failedCount = Number(item.failedCount || 0);

      // Basic growth score calculation
      let score = (successCount - failedCount) * frequency;

      // Apply age decay mechanism (7 days half life decay)
      const timestamp = Number(item.timestamp || Date.now());
      const ageDays = (Date.now() - timestamp) / (1000 * 60 * 60 * 24);
      const decay = 1 / (1 + ageDays / 7.0);
      score *= decay;

      suggestions.push({
        text: queryText,
        type: 'popular',
        score,
        payload: {
          frequency,
          successCount,
          failedCount,
        },
      });
    }

    // Future recommendation score placeholder hook

    return suggestions.sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, limit);
  }
}
