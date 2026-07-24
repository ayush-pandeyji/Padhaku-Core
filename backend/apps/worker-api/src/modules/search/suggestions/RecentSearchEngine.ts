import type { SuggestionItem } from './SuggestionTypes';
import type { SuggestionContext } from './SuggestionContext';
import type { SuggestionRepository } from './SuggestionRepository';

/**
 * Handles user search history and duplicate elimination for both registered users and guests.
 */
export class RecentSearchEngine {
  constructor(private readonly repo: SuggestionRepository) {}

  /**
   * Retrieves deduplicated search history sorted by timestamp.
   */
  public async getRecent(context: SuggestionContext, limit = 5): Promise<SuggestionItem[]> {
    if (!context.configuration.enableRecent) {
      return [];
    }

    const userId = context.userId || 'guest';
    const raw = await this.repo.getRecentQueries(userId, limit);

    const seen = new Set<string>();
    const suggestions: SuggestionItem[] = [];

    for (const item of raw) {
      const queryText = (item.query || item.text || '').trim();
      if (!queryText) continue;

      if (!seen.has(queryText)) {
        seen.add(queryText);
        suggestions.push({
          text: queryText,
          type: 'recent',
          score: 1.0,
          payload: {
            timestamp: item.timestamp || Date.now(),
            userId,
          },
        });
      }
    }

    return suggestions;
  }

  /**
   * Clears search history for a user.
   */
  public async clearHistory(userId: string): Promise<void> {
    await this.repo.clearRecentQueries(userId);
  }
}
