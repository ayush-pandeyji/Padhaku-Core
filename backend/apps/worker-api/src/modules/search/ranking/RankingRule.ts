import type { ISearchResult } from '../interfaces/ISearchResult';
import type { RankingContext } from './RankingContext';

/**
 * Interface representing a modular scoring rule executed in the weight pipeline.
 */
export interface RankingRule {
  name: string;
  evaluate(result: ISearchResult, context: RankingContext): number;
}
