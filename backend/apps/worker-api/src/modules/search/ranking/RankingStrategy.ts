import type { ISearchResult } from '../interfaces/ISearchResult';
import type { RankingContext } from './RankingContext';

/**
 * Interface contract defining search relevance sorting strategies.
 */
export interface RankingStrategy {
  /**
   * Sorts candidate results according to strategy criteria and scoring values.
   */
  rank(results: ISearchResult[], context: RankingContext): Promise<ISearchResult[]>;

  /**
   * Calculates the ranking score for a single result.
   */
  calculateScore(result: ISearchResult, context: RankingContext): number;

  /**
   * Verifies if this strategy matches the requested strategy name.
   */
  supports(strategyName: string): boolean;

  /**
   * Strategy name identifier.
   */
  getStrategyName(): string;

  /**
   * Strategy implementation version identifier.
   */
  getVersion(): string;
}
