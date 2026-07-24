import { SearchConfig, getSearchConfig } from './search.config';
import type { Env } from '../../../types/env.types';

/**
 * Service managing access to Enterprise Search settings.
 */
export class ConfigurationService {
  private readonly config: SearchConfig;

  constructor(env?: Partial<Env>) {
    this.config = getSearchConfig(env);
  }

  public get<K extends keyof SearchConfig>(key: K): SearchConfig[K] {
    return this.config[key];
  }

  public getConfig(): SearchConfig {
    return this.config;
  }
}
