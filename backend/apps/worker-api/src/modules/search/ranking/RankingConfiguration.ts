import { type RankingWeights, DEFAULT_RANKING_WEIGHTS } from './RankingWeights';

/**
 * Service managing score weights loaded from worker bindings or environment config.
 */
export class RankingConfiguration {
  private readonly weights: RankingWeights;

  constructor(env?: Record<string, unknown> | Partial<RankingWeights>) {
    this.weights = {
      TITLE_MATCH_WEIGHT: this.getNumber(
        env,
        'TITLE_MATCH_WEIGHT',
        DEFAULT_RANKING_WEIGHTS.TITLE_MATCH_WEIGHT,
      ),
      PREFIX_MATCH_WEIGHT: this.getNumber(
        env,
        'PREFIX_MATCH_WEIGHT',
        DEFAULT_RANKING_WEIGHTS.PREFIX_MATCH_WEIGHT,
      ),
      KEYWORD_WEIGHT: this.getNumber(env, 'KEYWORD_WEIGHT', DEFAULT_RANKING_WEIGHTS.KEYWORD_WEIGHT),
      TAG_WEIGHT: this.getNumber(env, 'TAG_WEIGHT', DEFAULT_RANKING_WEIGHTS.TAG_WEIGHT),
      SUBJECT_WEIGHT: this.getNumber(env, 'SUBJECT_WEIGHT', DEFAULT_RANKING_WEIGHTS.SUBJECT_WEIGHT),
      RECENCY_WEIGHT: this.getNumber(env, 'RECENCY_WEIGHT', DEFAULT_RANKING_WEIGHTS.RECENCY_WEIGHT),
      POPULARITY_WEIGHT: this.getNumber(
        env,
        'POPULARITY_WEIGHT',
        DEFAULT_RANKING_WEIGHTS.POPULARITY_WEIGHT,
      ),
      QUALITY_WEIGHT: this.getNumber(env, 'QUALITY_WEIGHT', DEFAULT_RANKING_WEIGHTS.QUALITY_WEIGHT),
      DOWNLOAD_WEIGHT: this.getNumber(
        env,
        'DOWNLOAD_WEIGHT',
        DEFAULT_RANKING_WEIGHTS.DOWNLOAD_WEIGHT,
      ),
      RATING_WEIGHT: this.getNumber(env, 'RATING_WEIGHT', DEFAULT_RANKING_WEIGHTS.RATING_WEIGHT),
      AUTHOR_REPUTATION_WEIGHT: this.getNumber(
        env,
        'AUTHOR_REPUTATION_WEIGHT',
        DEFAULT_RANKING_WEIGHTS.AUTHOR_REPUTATION_WEIGHT,
      ),
      PLATFORM_PRIORITY_WEIGHT: this.getNumber(
        env,
        'PLATFORM_PRIORITY_WEIGHT',
        DEFAULT_RANKING_WEIGHTS.PLATFORM_PRIORITY_WEIGHT,
      ),
      FUTURE_AI_SCORE_WEIGHT: this.getNumber(
        env,
        'FUTURE_AI_SCORE_WEIGHT',
        DEFAULT_RANKING_WEIGHTS.FUTURE_AI_SCORE_WEIGHT,
      ),
      FUTURE_SEMANTIC_SIMILARITY_WEIGHT: this.getNumber(
        env,
        'FUTURE_SEMANTIC_SIMILARITY_WEIGHT',
        DEFAULT_RANKING_WEIGHTS.FUTURE_SEMANTIC_SIMILARITY_WEIGHT,
      ),
    };
  }

  private getNumber(env: any, key: string, defaultValue: number): number {
    if (!env) return defaultValue;

    // Check direct key match (e.g. env.TITLE_MATCH_WEIGHT)
    if (env[key] !== undefined && env[key] !== null) {
      const parsed = Number(env[key]);
      return Number.isNaN(parsed) ? defaultValue : parsed;
    }

    // Check with system prefix (e.g. env.SEARCH_RANKING_TITLE_MATCH_WEIGHT)
    const prefixedVal = env[`SEARCH_RANKING_${key}`];
    if (prefixedVal !== undefined && prefixedVal !== null) {
      const parsed = Number(prefixedVal);
      return Number.isNaN(parsed) ? defaultValue : parsed;
    }

    return defaultValue;
  }

  public getWeights(): RankingWeights {
    return this.weights;
  }

  public getWeight<K extends keyof RankingWeights>(key: K): number {
    return this.weights[key];
  }
}
