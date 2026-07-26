import { describe, expect, it } from 'vitest';
import { RankingEngine } from '../ranking/RankingEngine';
import type { ISearchResult } from '../interfaces/ISearchResult';

/**
 * Unit tests for RankingEngine.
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

  it('should apply exact title match boost', async () => {
    const results: ISearchResult[] = [
      { id: '1', score: 0.1, entityType: 'note', title: 'mathematics', payload: {} },
      { id: '2', score: 0.1, entityType: 'note', title: 'basic mathematics guide', payload: {} },
    ];

    const ranked = await engine.rank(results, 'default', { query: 'mathematics' });
    // exact title match should boost 'mathematics' to the top
    expect(ranked[0].id).toBe('1');
  });

  it('should apply subject match boost', async () => {
    const results: ISearchResult[] = [
      {
        id: '1',
        score: 0.1,
        entityType: 'note',
        title: 'Intro Lecture',
        payload: { subject: 'physics' },
      },
      {
        id: '2',
        score: 0.1,
        entityType: 'note',
        title: 'Chemistry Lab Notes',
        payload: { subject: 'chemistry' },
      },
    ];

    const ranked = await engine.rank(results, 'default', { query: 'physics lecture' });
    // subject match 'physics' should boost the first document
    expect(ranked[0].id).toBe('1');
  });
});
