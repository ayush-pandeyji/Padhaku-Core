import type { SuggestionItem } from './SuggestionTypes';
import type { SuggestionContext } from './SuggestionContext';
import type { SuggestionRepository } from './SuggestionRepository';
import { AutocompleteEngine } from './AutocompleteEngine';
import { RecentSearchEngine } from './RecentSearchEngine';
import { TrendingEngine } from './TrendingEngine';
import { PopularKeywordEngine } from './PopularKeywordEngine';

/**
 * Orchestrator coordinating autocomplete, recent, trending, and popular keywords engines.
 */
export class SuggestionEngine {
  private readonly autocomplete: AutocompleteEngine;
  private readonly recent: RecentSearchEngine;
  private readonly trending: TrendingEngine;
  private readonly popular: PopularKeywordEngine;

  constructor(private readonly repo: SuggestionRepository) {
    this.autocomplete = new AutocompleteEngine(repo);
    this.recent = new RecentSearchEngine(repo);
    this.trending = new TrendingEngine(repo);
    this.popular = new PopularKeywordEngine(repo);
  }

  /**
   * Aggregates and sorts candidate recommendations from all active engines.
   */
  public async getSuggestions(
    term: string,
    context: SuggestionContext,
    limit = 5,
  ): Promise<SuggestionItem[]> {
    const suggestions: SuggestionItem[] = [];

    // 1. Fetch autocomplete predictions (only if prefix term exists)
    if (term && term.trim().length > 0) {
      const completions = await this.autocomplete.getSuggestions(term, context);
      suggestions.push(...completions);
    }

    // 2. Fetch user historical queries
    const recentQueries = await this.recent.getRecent(context, limit);
    suggestions.push(...recentQueries);

    // 3. Fetch trending searches
    const trendingQueries = await this.trending.getTrending(context, limit);
    suggestions.push(...trendingQueries);

    // 4. Fetch popular keywords
    const popularKeywords = await this.popular.getPopular(context, limit);
    suggestions.push(...popularKeywords);

    // Remove duplicates across categories and sort descending by score
    const seen = new Set<string>();
    const uniqueSuggestions: SuggestionItem[] = [];

    for (const item of suggestions) {
      const key = `${item.text}:${item.type}`;
      if (!seen.has(key)) {
        seen.add(key);
        uniqueSuggestions.push(item);
      }
    }

    return uniqueSuggestions.sort((a, b) => (b.score || 0) - (a.score || 0)).slice(0, limit);
  }
}
