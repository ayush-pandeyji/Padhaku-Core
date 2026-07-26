import { describe, expect, it, vi } from 'vitest';
import { RankingEngine } from '../RankingEngine';
import { RankingConfiguration } from '../RankingConfiguration';
import { DefaultRankingStrategy } from '../DefaultRankingStrategy';
import type { RankingStrategy } from '../RankingStrategy';
import type { ISearchResult } from '../../interfaces/ISearchResult';
import type { RankingContext } from '../RankingContext';
import { Logger } from '../../../../lib/logger/logger.service';

describe('RankingEngine & Scoring System', () => {
  const dummyResults: ISearchResult[] = [
    {
      id: 'doc_1',
      title: 'Introduction to Calculus',
      score: 1.0,
      entityType: 'note',
      payload: {
        popularity: 0.8,
        qualityScore: 0.9,
        downloadsCount: 50,
        rating: 4.5,
        createdAt: '2026-07-20T00:00:00.000Z',
      },
    },
    {
      id: 'doc_2',
      title: 'Advanced Algebra',
      score: 1.0,
      entityType: 'note',
      payload: {
        popularity: 0.9,
        qualityScore: 0.8,
        downloadsCount: 100,
        rating: 4.8,
        createdAt: '2026-07-22T00:00:00.000Z',
      },
    },
    {
      id: 'doc_3',
      title: 'Calculus Limits and Continuity',
      score: 1.0,
      entityType: 'note',
      payload: {
        popularity: 0.5,
        qualityScore: 0.5,
        downloadsCount: 10,
        rating: 3.5,
        createdAt: '2026-07-24T00:00:00.000Z',
      },
    },
  ];

  it('calculates weighted multi-factor scores correctly', async () => {
    const config = new RankingConfiguration({
      TITLE_MATCH_WEIGHT: 100.0,
      KEYWORD_WEIGHT: 10.0,
      POPULARITY_WEIGHT: 5.0,
    });

    const engine = new RankingEngine(config, Logger);
    const ranked = await engine.rank(dummyResults, 'weighted', {
      query: 'introduction to calculus',
      searchTimestamp: new Date('2026-07-24T12:00:00.000Z').getTime(),
    });

    // doc_1 should rank first due to exact title match (Calculus match)
    expect(ranked[0].id).toBe('doc_1');
    expect(ranked[0].score).toBeGreaterThan(ranked[1].score);
  });

  it('supports tie breaking configurations', async () => {
    // For identical score targets, resolve tie via newest first vs alphabetical vs rating
    const results = [
      {
        id: 'a',
        title: 'Calculus A',
        score: 5.0,
        entityType: 'note',
        payload: { rating: 4.0, createdAt: '2026-07-01T00:00:00.000Z' },
      },
      {
        id: 'b',
        title: 'Calculus B',
        score: 5.0,
        entityType: 'note',
        payload: { rating: 4.5, createdAt: '2026-07-05T00:00:00.000Z' },
      },
    ];

    const strategy = new DefaultRankingStrategy();
    const context: RankingContext = {
      query: 'calculus',
      searchTimestamp: Date.now(),
      configuration: new RankingConfiguration({
        TITLE_MATCH_WEIGHT: 0,
        PREFIX_MATCH_WEIGHT: 0,
        KEYWORD_WEIGHT: 0,
        TAG_WEIGHT: 0,
        SUBJECT_WEIGHT: 0,
        RECENCY_WEIGHT: 0,
        POPULARITY_WEIGHT: 0,
        QUALITY_WEIGHT: 0,
        DOWNLOAD_WEIGHT: 0,
        RATING_WEIGHT: 0,
        AUTHOR_REPUTATION_WEIGHT: 0,
        PLATFORM_PRIORITY_WEIGHT: 0,
        FUTURE_AI_SCORE_WEIGHT: 0,
        FUTURE_SEMANTIC_SIMILARITY_WEIGHT: 0,
      }),
    };

    // 1. Newest First
    context.filters = { tieBreaker: 'newest' };
    const rankedNewest = await strategy.rank(results, context);
    expect(rankedNewest[0].id).toBe('b');

    // 2. Highest Rating
    context.filters = { tieBreaker: 'highest_rating' };
    const rankedRating = await strategy.rank(results, context);
    expect(rankedRating[0].id).toBe('b');

    // 3. Alphabetical
    context.filters = { tieBreaker: 'alphabetical' };
    const rankedAlphabetical = await strategy.rank(results, context);
    expect(rankedAlphabetical[0].id).toBe('a');
  });

  it('allows strategy selection and executes fallbacks', async () => {
    const engine = new RankingEngine();
    const ranked = await engine.rank(dummyResults, 'nonexistent_strategy');
    expect(ranked).toHaveLength(3);
  });

  it('verifies custom strategy compatibility', async () => {
    const customStrategy: RankingStrategy = {
      supports: (name) => name === 'custom',
      getStrategyName: () => 'CustomStrategy',
      getVersion: () => '1.0.0',
      calculateScore: () => 999.0,
      rank: async (res) => res.map((r) => ({ ...r, score: 999.0 })),
    };

    const engine = new RankingEngine(undefined, undefined, [customStrategy]);
    const ranked = await engine.rank(dummyResults, 'custom');
    expect(ranked[0].score).toBe(999.0);
  });

  it('handles edge cases gracefully', async () => {
    const engine = new RankingEngine();
    const rankedNull = await engine.rank([]);
    expect(rankedNull).toEqual([]);
  });

  // Benchmark / Stress placeholder tests (Task 9)
  it('benchmarks processing of thousands of candidate results efficiently', async () => {
    const bulkResults: ISearchResult[] = [];
    for (let i = 0; i < 2000; i++) {
      bulkResults.push({
        id: `doc_${i}`,
        title: `Document number ${i}`,
        score: 1.0,
        entityType: 'note',
        payload: {
          popularity: Math.random(),
          rating: Math.random() * 5,
        },
      });
    }

    const engine = new RankingEngine();
    const startTime = Date.now();
    const ranked = await engine.rank(bulkResults, 'default', { query: 'Document number 500' });
    const duration = Date.now() - startTime;

    expect(ranked).toHaveLength(2000);
    expect(duration).toBeLessThan(100); // Should rank 2000 items in <100ms
  });
});
