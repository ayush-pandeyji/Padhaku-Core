import type { ISearchResult } from '../interfaces/ISearchResult';

/**
 * Normalized result wrapper output from the Ranking Engine pipeline.
 */
export interface RankingResult extends ISearchResult {
  matchScores?: Record<string, number>; // Breakdown of score factors
}
