import type { IRankingStrategy } from '../interfaces/IRankingStrategy';
import type { ISearchResult } from '../interfaces/ISearchResult';
import type { RankingStrategy } from './RankingStrategy';
import { DefaultRankingStrategy } from './DefaultRankingStrategy';
import { RankingConfiguration } from './RankingConfiguration';
import type { RankingContext } from './RankingContext';
import { Logger, type LoggerService } from '../../../lib/logger/logger.service';

/**
 * Enterprise Ranking Engine responsible for scoring and ordering candidate search results.
 */
export class RankingEngine {
  private readonly strategies: RankingStrategy[] = [];
  private readonly defaultStrategy: RankingStrategy;

  constructor(
    private readonly config: RankingConfiguration = new RankingConfiguration(),
    private readonly logger: LoggerService = Logger,
    strategies?: RankingStrategy[],
  ) {
    this.defaultStrategy = new DefaultRankingStrategy();
    if (strategies && strategies.length > 0) {
      this.strategies = strategies;
    } else {
      this.strategies = [this.defaultStrategy];
    }
  }

  /**
   * Refined rank method orchestrating the scoring pipeline.
   * Leverages custom strategies and supports backward compatibility with Sprint 3 interfaces.
   */
  public async rank(
    results: ISearchResult[],
    legacyStrategy?: IRankingStrategy | string,
    contextParams?: Partial<RankingContext>,
  ): Promise<ISearchResult[]> {
    const startTime = Date.now();

    if (!results || results.length === 0) {
      return [];
    }

    // 1. Resolve strategy name
    let strategyName = 'default';
    if (legacyStrategy) {
      strategyName = typeof legacyStrategy === 'string'
        ? legacyStrategy
        : legacyStrategy.name;
    }

    // 2. Locate matching strategy
    const strategy = this.strategies.find((s) => s.supports(strategyName)) || this.defaultStrategy;

    // 3. Assemble execution context
    const context: RankingContext = {
      query: contextParams?.query || '',
      userRole: contextParams?.userRole,
      platform: contextParams?.platform || 'padhaku_default',
      filters: contextParams?.filters || {},
      language: contextParams?.language || 'en',
      requestedEntity: contextParams?.requestedEntity,
      searchTimestamp: contextParams?.searchTimestamp || Date.now(),
      configuration: this.config,
      personalizationPlaceholder: contextParams?.personalizationPlaceholder,
      learningHistoryPlaceholder: contextParams?.learningHistoryPlaceholder,
    };

    this.logger.info('RankingEngine pipeline initiated', {
      strategy: strategy.getStrategyName(),
      version: strategy.getVersion(),
      candidatesCount: results.length,
    });

    // 4. Execute pipeline rank operation
    const rankedResults = await strategy.rank(results, context);

    this.logger.info('RankingEngine pipeline completed', {
      strategy: strategy.getStrategyName(),
      latencyMs: Date.now() - startTime,
      candidatesCount: results.length,
    });

    return rankedResults;
  }
}
