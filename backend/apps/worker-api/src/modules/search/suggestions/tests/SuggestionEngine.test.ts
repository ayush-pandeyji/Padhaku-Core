import { describe, expect, it, vi } from 'vitest';
import { SuggestionRepository } from '../SuggestionRepository';
import { SuggestionService } from '../SuggestionService';
import { SuggestionConfiguration } from '../SuggestionConfiguration';
import { AutocompleteEngine } from '../AutocompleteEngine';
import { RecentSearchEngine } from '../RecentSearchEngine';
import { TrendingEngine } from '../TrendingEngine';
import { PopularKeywordEngine } from '../PopularKeywordEngine';
import type { SearchRepository } from '../../repositories/SearchRepository';
import type { SearchCacheManager } from '../../cache/SearchCacheManager';
import type { ISearchSuggestion } from '../../interfaces/ISearchSuggestion';

describe('Suggestions & Autocomplete Engine', () => {
  const mockSuggestions: ISearchSuggestion[] = [
    { text: 'Calculus Limits', score: 1.5, highlightedText: '<b>Calculus</b> Limits' },
    { text: 'Calculus Derivatives', score: 1.2 },
  ];

  const mockRecent = [
    { query: 'Calculus Limits', timestamp: Date.now() - 3600000 },
    { query: 'Calculus Derivatives', timestamp: Date.now() - 7200000 },
  ];

  const mockTrending = [
    { query: 'Physics Electromagnetism', platformId: 'padhaku_default', score: 2.0 },
    {
      query: 'Chemistry Organic',
      platformId: 'padhaku_default',
      score: 1.5,
      frequency: 10,
      successCount: 8,
      failedCount: 2,
      timestamp: Date.now() - 100000,
    },
  ];

  const mockSearchRepo = {
    getSuggestions: vi.fn().mockResolvedValue(mockSuggestions),
    getRecentSearches: vi.fn().mockResolvedValue(mockRecent),
    getTrendingSearches: vi.fn().mockResolvedValue(mockTrending),
  } as unknown as SearchRepository;

  const suggestRepo = new SuggestionRepository(mockSearchRepo);

  it('AutocompleteEngine matches prefixes and entity suggestions', async () => {
    const autocomplete = new AutocompleteEngine(suggestRepo);
    const config = new SuggestionConfiguration();
    const context = {
      platform: 'padhaku_default',
      language: 'en',
      subject: 'Math',
      configuration: config,
    };

    const result = await autocomplete.getSuggestions('cal', context);
    expect(result).toHaveLength(2); // 2 raw suggestions matches
    expect(result[0].text).toBe('Calculus Limits');

    const entityResult = await autocomplete.getSuggestions('note', context);
    expect(entityResult).toHaveLength(3); // 2 raw suggestions + 1 'note' entity match
    expect(entityResult.some((item) => item.type === 'entity')).toBe(true);
  });

  it('RecentSearchEngine filters and deduplicates historical searches', async () => {
    const recentEngine = new RecentSearchEngine(suggestRepo);
    const config = new SuggestionConfiguration();
    const context = {
      userId: 'usr_test',
      platform: 'padhaku_default',
      language: 'en',
      configuration: config,
    };

    const result = await recentEngine.getRecent(context);
    expect(result).toHaveLength(2);
    expect(result[0].type).toBe('recent');
    expect(result[0].text).toBe('Calculus Limits');
  });

  it('TrendingEngine supports platform specific queries', async () => {
    const trendingEngine = new TrendingEngine(suggestRepo);
    const config = new SuggestionConfiguration();
    const context = {
      platform: 'padhaku_default',
      language: 'en',
      configuration: config,
    };

    const result = await trendingEngine.getTrending(context);
    expect(result).toHaveLength(2);
    expect(result[0].type).toBe('trending');
    expect(result[0].text).toBe('Physics Electromagnetism');

    const strangerContext = { ...context, platform: 'plat_other' };
    const resStranger = await trendingEngine.getTrending(strangerContext);
    expect(resStranger).toHaveLength(0);
  });

  it('PopularKeywordEngine scores keywords using decay mechanisms', async () => {
    const popularEngine = new PopularKeywordEngine(suggestRepo);
    const config = new SuggestionConfiguration();
    const context = {
      platform: 'padhaku_default',
      language: 'en',
      configuration: config,
    };

    const result = await popularEngine.getPopular(context);
    expect(result).toHaveLength(2);
    expect(result[0].score).toBeGreaterThan(0);
  });

  it('SuggestionConfiguration disables suggestions dynamically', async () => {
    const autocomplete = new AutocompleteEngine(suggestRepo);
    const config = new SuggestionConfiguration({
      ENABLE_SUGGEST_AUTOCOMPLETE: false,
    });
    const context = {
      platform: 'padhaku_default',
      language: 'en',
      configuration: config,
    };

    const result = await autocomplete.getSuggestions('cal', context);
    expect(result).toHaveLength(0);
  });

  it('SuggestionService integrates with CacheManager', async () => {
    const mockCache = {
      get: vi.fn().mockResolvedValue(null),
      set: vi.fn().mockResolvedValue(undefined),
    } as unknown as SearchCacheManager;

    const service = new SuggestionService(suggestRepo, mockCache);
    const result = await service.getSuggestions('cal', { userId: 'usr_test' });

    expect(result.term).toBe('cal');
    expect(result.suggestions).toBeDefined();
    expect(mockCache.get).toHaveBeenCalled();
    expect(mockCache.set).toHaveBeenCalled();
  });

  it('SuggestionService support clearing recent history', async () => {
    const mockSearchRepoWithClear = {
      ...mockSearchRepo,
      clearRecentSearches: vi.fn().mockResolvedValue(undefined),
    } as unknown as SearchRepository;

    const repoWithClear = new SuggestionRepository(mockSearchRepoWithClear);
    const service = new SuggestionService(repoWithClear);
    await service.clearHistory('usr_test');
    expect(mockSearchRepoWithClear.clearRecentSearches).toHaveBeenCalledWith('usr_test');
  });
});
