import { type SearchConfig, getSearchConfig } from './search.config';
import type { Env } from '../../../types/env.types';

/**
 * Service managing access to Enterprise Search settings.
 */
export class ConfigurationService {
  private readonly config: SearchConfig;

  constructor(env?: Partial<Env>) {
    this.config = getSearchConfig(env);
  }

  // Overload signatures for type-safe config access and flexible unknown keys
  public get<K extends keyof SearchConfig>(key: K): SearchConfig[K];
  public get(key: string): unknown;
  public get(key: any): any {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    return (this.config as any)[key];
  }

  public getConfig(): SearchConfig {
    return this.config;
  }
}
