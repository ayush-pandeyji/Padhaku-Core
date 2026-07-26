import type { ISearchResult } from '../interfaces/ISearchResult';
import type { RankingStrategy } from './RankingStrategy';
import type { RankingContext } from './RankingContext';

/**
 * Default weighted multi-factor ranking strategy implementation.
 */
export class DefaultRankingStrategy implements RankingStrategy {
  public supports(strategyName: string): boolean {
    return (
      !strategyName ||
      strategyName.toLowerCase() === 'default' ||
      strategyName.toLowerCase() === 'weighted'
    );
  }

  public getStrategyName(): string {
    return 'DefaultRankingStrategy';
  }

  public getVersion(): string {
    return '1.0.0';
  }

  public calculateScore(result: ISearchResult, context: RankingContext): number {
    const config = context.configuration;
    const query = (context.query || '').toLowerCase().trim();
    const payload = result.payload || {};

    let score = result.score || 0;

    // 1. Exact Title Match
    const title = (result.title || '').toLowerCase().trim();
    if (query && title === query) {
      score += config.getWeight('TITLE_MATCH_WEIGHT');
    }

    // 2. Prefix Match
    if (query && title.startsWith(query)) {
      score += config.getWeight('PREFIX_MATCH_WEIGHT');
    }

    // 3. Keyword Match in Title/Snippet
    if (query) {
      const queryWords = query.split(/\s+/);
      let matchCount = 0;
      for (const word of queryWords) {
        if (
          word &&
          (title.includes(word) || (result.snippet && result.snippet.toLowerCase().includes(word)))
        ) {
          matchCount++;
        }
      }
      score += matchCount * config.getWeight('KEYWORD_WEIGHT');
    }

    // 4. Tag Match
    const tags = Array.isArray(payload.tags)
      ? payload.tags.map((t: string) => String(t).toLowerCase())
      : [];
    if (query && tags.length > 0) {
      let tagMatches = 0;
      const queryWords = query.split(/\s+/);
      for (const word of queryWords) {
        if (word && tags.includes(word)) {
          tagMatches++;
        }
      }
      score += tagMatches * config.getWeight('TAG_WEIGHT');
    }

    // 5. Subject Match
    const subject = String(payload.subject || '').toLowerCase();
    if (query && subject && query.includes(subject)) {
      score += config.getWeight('SUBJECT_WEIGHT');
    }

    // 6. Recency (Age decay)
    const createdAtStr = payload.createdAt || payload.updatedAt;
    if (createdAtStr) {
      const createdDate = new Date(createdAtStr as string).getTime();
      const ageMs = Math.max(0, context.searchTimestamp - createdDate);
      const ageDays = ageMs / (1000 * 60 * 60 * 24);
      // Recency multiplier between 0 and 1
      const recencyFactor = 1 / (1 + ageDays / 30.0); // decay half-life 30 days
      score += recencyFactor * config.getWeight('RECENCY_WEIGHT');
    }

    // 7. Popularity score
    const popularity = Number(payload.popularity || 0);
    if (!Number.isNaN(popularity)) {
      score += popularity * config.getWeight('POPULARITY_WEIGHT');
    }

    // 8. Content quality score
    const qualityScore = Number(payload.qualityScore || 0);
    if (!Number.isNaN(qualityScore)) {
      score += qualityScore * config.getWeight('QUALITY_WEIGHT');
    }

    // 9. Download count
    const downloadsCount = Number(payload.downloadsCount || 0);
    if (!Number.isNaN(downloadsCount) && downloadsCount > 0) {
      // Log scale to prevent huge counts dominating completely
      const downloadsFactor = Math.log1p(downloadsCount);
      score += downloadsFactor * config.getWeight('DOWNLOAD_WEIGHT');
    }

    // 10. Rating score
    const rating = Number(payload.rating || 0);
    if (!Number.isNaN(rating)) {
      score += rating * config.getWeight('RATING_WEIGHT');
    }

    // 11. Author Reputation (placeholder)
    const authorReputation = Number(payload.authorReputation || 1.0);
    score += authorReputation * config.getWeight('AUTHOR_REPUTATION_WEIGHT');

    // 12. Platform Priority
    const platformPriority = Number(payload.platformPriority || 0);
    if (!Number.isNaN(platformPriority)) {
      score += platformPriority * config.getWeight('PLATFORM_PRIORITY_WEIGHT');
    }

    // 13. Future AI Score (placeholder extension)
    const aiScore = Number(payload.aiScore || 0);
    if (!Number.isNaN(aiScore)) {
      score += aiScore * config.getWeight('FUTURE_AI_SCORE_WEIGHT');
    }

    // 14. Future Semantic Similarity (placeholder extension)
    const semanticScore = Number(payload.semanticScore || 0);
    if (!Number.isNaN(semanticScore)) {
      score += semanticScore * config.getWeight('FUTURE_SEMANTIC_SIMILARITY_WEIGHT');
    }

    return score;
  }

  public async rank(results: ISearchResult[], context: RankingContext): Promise<ISearchResult[]> {
    // 1. Calculate Score & Weight Aggregation
    const itemsWithScores = results.map((res) => {
      const computedScore = this.calculateScore(res, context);
      return {
        ...res,
        score: computedScore,
      };
    });

    // 2. Resolve tie breaker strategy from filters or configuration parameters
    const tieBreaker = String(context.filters?.tieBreaker || 'newest_first');

    // 3. Sort & Tie-Break
    return itemsWithScores.sort((a, b) => {
      const diff = b.score - a.score;
      if (Math.abs(diff) > 0.00001) {
        return diff;
      }
      return this.tieBreak(a, b, tieBreaker);
    });
  }

  private tieBreak(a: ISearchResult, b: ISearchResult, strategy: string): number {
    const payloadA = a.payload || {};
    const payloadB = b.payload || {};

    switch (strategy.toLowerCase()) {
      case 'newest_first':
      case 'newest': {
        const dateA = new Date((payloadA.createdAt as string) || 0).getTime();
        const dateB = new Date((payloadB.createdAt as string) || 0).getTime();
        return dateB - dateA;
      }
      case 'popularity':
      case 'highest_popularity': {
        const popA = Number(payloadA.popularity || 0);
        const popB = Number(payloadB.popularity || 0);
        return popB - popA;
      }
      case 'alphabetical': {
        const titleA = a.title || '';
        const titleB = b.title || '';
        return titleA.localeCompare(titleB);
      }
      case 'rating':
      case 'highest_rating': {
        const ratingA = Number(payloadA.rating || 0);
        const ratingB = Number(payloadB.rating || 0);
        return ratingB - ratingA;
      }
      case 'manual':
      case 'manual_priority': {
        const priorityA = Number(payloadA.manualPriority || 0);
        const priorityB = Number(payloadB.manualPriority || 0);
        return priorityB - priorityA;
      }
      case 'ai':
      case 'ai_recommendation': {
        const aiRecA = Number(payloadA.aiRecommendationScore || 0);
        const aiRecB = Number(payloadB.aiRecommendationScore || 0);
        return aiRecB - aiRecA;
      }
      default:
        return (a.title || '').localeCompare(b.title || '');
    }
  }
}
