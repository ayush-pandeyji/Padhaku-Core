import { describe, expect, it } from 'vitest';
import {
  getSearchConfig,
  DEFAULT_SEARCH_CONFIG,
  searchConfigSchema,
} from '../config/search.config';

describe('Search Configuration Module', () => {
  it('should return default config when no env is provided', () => {
    const config = getSearchConfig();
    expect(config).toEqual(DEFAULT_SEARCH_CONFIG);
  });

  it('should parse environment variables correctly', () => {
    const env = {
      SEARCH_PROVIDER: 'vectorize',
      SEARCH_CACHE_PROVIDER: 'redis',
      SEARCH_ANALYTICS: 'true',
      SEARCH_EVENTS: 'false',
    };
    const config = getSearchConfig(env as never);
    expect(config.SEARCH_PROVIDER).toBe('vectorize');
    expect(config.SEARCH_CACHE_PROVIDER).toBe('redis');
    expect(config.SEARCH_ANALYTICS).toBe(true);
    expect(config.SEARCH_EVENTS).toBe(false);
  });

  it('should fall back to defaults on invalid provider', () => {
    const env = {
      SEARCH_PROVIDER: 'invalid-provider-name',
    };
    const config = getSearchConfig(env as never);
    expect(config.SEARCH_PROVIDER).toBe('d1');
  });

  it('should validate via Zod searchConfigSchema', () => {
    const valid = searchConfigSchema.safeParse({
      SEARCH_PROVIDER: 'opensearch',
      SEARCH_CACHE_PROVIDER: 'memory',
    });
    expect(valid.success).toBe(true);
  });
});
