import { z } from 'zod';
import type { Env } from '../../../types/env.types';
import type { SearchCacheProviderType, SearchProviderType } from '../types/SearchTypes';

/**
 * Zod Validation schema for Enterprise Search Engine configuration.
 */
export const searchConfigSchema = z.object({
  SEARCH_PROVIDER: z
    .enum(['d1', 'vectorize', 'meilisearch', 'typesense', 'elasticsearch', 'opensearch'])
    .default('d1'),
  SEARCH_CACHE_PROVIDER: z.enum(['kv', 'redis', 'memory', 'edge']).default('kv'),
  SEARCH_ANALYTICS: z.boolean().default(true),
  SEARCH_EVENTS: z.boolean().default(true),
  SEARCH_SUGGESTIONS: z.boolean().default(true),
  SEARCH_TRENDING: z.boolean().default(true),
  SEARCH_INDEXING: z.boolean().default(true),
});

export interface SearchConfig {
  SEARCH_PROVIDER: SearchProviderType;
  SEARCH_CACHE_PROVIDER: SearchCacheProviderType;
  SEARCH_ANALYTICS: boolean;
  SEARCH_EVENTS: boolean;
  SEARCH_SUGGESTIONS: boolean;
  SEARCH_TRENDING: boolean;
  SEARCH_INDEXING: boolean;
}

/**
 * Safe default search configuration settings.
 */
export const DEFAULT_SEARCH_CONFIG: SearchConfig = {
  SEARCH_PROVIDER: 'd1',
  SEARCH_CACHE_PROVIDER: 'kv',
  SEARCH_ANALYTICS: true,
  SEARCH_EVENTS: true,
  SEARCH_SUGGESTIONS: true,
  SEARCH_TRENDING: true,
  SEARCH_INDEXING: true,
};

/**
 * Parses boolean string or boolean primitive safely.
 */
function parseBool(val: string | boolean | undefined, defaultVal: boolean): boolean {
  if (val === undefined || val === null) return defaultVal;
  if (typeof val === 'boolean') return val;
  return val.toLowerCase() === 'true';
}

/**
 * Parses and validates environment bindings against SearchConfig schema.
 */
export function getSearchConfig(env?: Partial<Env>): SearchConfig {
  if (!env) return DEFAULT_SEARCH_CONFIG;

  const rawConfig = {
    SEARCH_PROVIDER: env.SEARCH_PROVIDER || DEFAULT_SEARCH_CONFIG.SEARCH_PROVIDER,
    SEARCH_CACHE_PROVIDER: env.SEARCH_CACHE_PROVIDER || DEFAULT_SEARCH_CONFIG.SEARCH_CACHE_PROVIDER,
    SEARCH_ANALYTICS: parseBool(env.SEARCH_ANALYTICS, DEFAULT_SEARCH_CONFIG.SEARCH_ANALYTICS),
    SEARCH_EVENTS: parseBool(env.SEARCH_EVENTS, DEFAULT_SEARCH_CONFIG.SEARCH_EVENTS),
    SEARCH_SUGGESTIONS: parseBool(env.SEARCH_SUGGESTIONS, DEFAULT_SEARCH_CONFIG.SEARCH_SUGGESTIONS),
    SEARCH_TRENDING: parseBool(env.SEARCH_TRENDING, DEFAULT_SEARCH_CONFIG.SEARCH_TRENDING),
    SEARCH_INDEXING: parseBool(env.SEARCH_INDEXING, DEFAULT_SEARCH_CONFIG.SEARCH_INDEXING),
  };

  const parsed = searchConfigSchema.safeParse(rawConfig);
  if (!parsed.success) {
    return DEFAULT_SEARCH_CONFIG;
  }
  return parsed.data as SearchConfig;
}
