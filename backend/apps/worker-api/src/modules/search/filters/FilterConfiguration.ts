export interface FilterConfigMap {
  ENABLE_LANGUAGE_FILTER: boolean;
  ENABLE_TAG_FILTER: boolean;
  ENABLE_AUTHOR_FILTER: boolean;
  ENABLE_BRANCH_FILTER: boolean;
  ENABLE_SUBJECT_FILTER: boolean;
  [key: string]: boolean;
}

/**
 * Filter Configuration service loaded from worker environment bindings.
 */
export class FilterConfiguration {
  private readonly config: FilterConfigMap;

  constructor(env?: Record<string, unknown>) {
    this.config = {
      ENABLE_LANGUAGE_FILTER: this.getBool(env, 'ENABLE_LANGUAGE_FILTER', true),
      ENABLE_TAG_FILTER: this.getBool(env, 'ENABLE_TAG_FILTER', true),
      ENABLE_AUTHOR_FILTER: this.getBool(env, 'ENABLE_AUTHOR_FILTER', true),
      ENABLE_BRANCH_FILTER: this.getBool(env, 'ENABLE_BRANCH_FILTER', true),
      ENABLE_SUBJECT_FILTER: this.getBool(env, 'ENABLE_SUBJECT_FILTER', true),
    };
  }

  private getBool(env: any, key: string, defaultValue: boolean): boolean {
    if (!env) return defaultValue;

    if (env[key] !== undefined && env[key] !== null) {
      if (typeof env[key] === 'boolean') return env[key];
      return String(env[key]).toLowerCase() === 'true';
    }

    const prefixedVal = env[`SEARCH_FILTER_${key}`];
    if (prefixedVal !== undefined && prefixedVal !== null) {
      if (typeof prefixedVal === 'boolean') return prefixedVal;
      return String(prefixedVal).toLowerCase() === 'true';
    }

    return defaultValue;
  }

  /**
   * Returns whether a specific filter field is enabled.
   */
  public isEnabled(fieldName: string): boolean {
    const configKey = `ENABLE_${fieldName.toUpperCase()}_FILTER`;
    if (this.config[configKey] !== undefined) {
      return this.config[configKey];
    }
    return true;
  }
}
