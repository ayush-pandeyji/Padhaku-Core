/**
 * Weighted scoring factors for ranking search matches.
 */
export interface RankingWeights {
  TITLE_MATCH_WEIGHT: number;
  PREFIX_MATCH_WEIGHT: number;
  KEYWORD_WEIGHT: number;
  TAG_WEIGHT: number;
  SUBJECT_WEIGHT: number;
  RECENCY_WEIGHT: number;
  POPULARITY_WEIGHT: number;
  QUALITY_WEIGHT: number;
  DOWNLOAD_WEIGHT: number;
  RATING_WEIGHT: number;
  AUTHOR_REPUTATION_WEIGHT: number; // Placeholder weight
  PLATFORM_PRIORITY_WEIGHT: number;
  FUTURE_AI_SCORE_WEIGHT: number; // Placeholder weight
  FUTURE_SEMANTIC_SIMILARITY_WEIGHT: number; // Placeholder weight
}

/**
 * Default weight values if no environment overrides are found.
 */
export const DEFAULT_RANKING_WEIGHTS: RankingWeights = {
  TITLE_MATCH_WEIGHT: 10.0,
  PREFIX_MATCH_WEIGHT: 5.0,
  KEYWORD_WEIGHT: 2.0,
  TAG_WEIGHT: 3.0,
  SUBJECT_WEIGHT: 4.0,
  RECENCY_WEIGHT: 3.0,
  POPULARITY_WEIGHT: 2.5,
  QUALITY_WEIGHT: 3.5,
  DOWNLOAD_WEIGHT: 1.5,
  RATING_WEIGHT: 2.0,
  AUTHOR_REPUTATION_WEIGHT: 1.0,
  PLATFORM_PRIORITY_WEIGHT: 2.0,
  FUTURE_AI_SCORE_WEIGHT: 1.0,
  FUTURE_SEMANTIC_SIMILARITY_WEIGHT: 1.0,
};
