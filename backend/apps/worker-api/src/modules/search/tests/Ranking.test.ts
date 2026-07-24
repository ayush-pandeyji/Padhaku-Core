import { describe, expect, it } from 'vitest';
import { RankingEngine } from '../ranking/RankingEngine';
import type { ISearchResult } from '../interfaces/ISearchResult';

/**
 * Unit tests for RankingEngine.
 *
 * TODO: Add custom weighted ranking algorithm tests in Sprint 2.
 */
describe('RankingEngine', () => {
  const engine = new RankingEngine();

  it('should sort results by descending score', async () => {
    const results: ISearchResult[] = [
      { id: '1', score: 0.5, entityType: 'note', title: 'Low score', payload: {} },
      { id: '2', score: 0.9, entityType: 'note', title: 'High score', payload: {} },
      { id: '3', score: 0.7, entityType: 'note', title: 'Mid score', payload: {} },
    ];

    const ranked = await engine.rank(results);
    expect(ranked[0].id).toBe('2');
    expect(ranked[1].id).toBe('3');
    expect(ranked[2].id).toBe('1');
  });

  // TODO: Add tests for BM25 weight strategies in Sprint 2
});
