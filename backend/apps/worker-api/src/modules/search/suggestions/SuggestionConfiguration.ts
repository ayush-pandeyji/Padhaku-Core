/**
 * Handles suggest toggles loaded from Cloudflare Workers bindings.
 */
export class SuggestionConfiguration {
  public readonly enableAutocomplete: boolean;
  public readonly enableTrending: boolean;
  public readonly enableRecent: boolean;
  public readonly enablePopular: boolean;
  public readonly enableSubjectSuggestions: boolean;
  public readonly enableTeacherSuggestions: boolean;
  public readonly enableAiSuggestions: boolean;

  constructor(env?: Record<string, unknown>) {
    this.enableAutocomplete = this.getBool(env, 'ENABLE_SUGGEST_AUTOCOMPLETE', true);
    this.enableTrending = this.getBool(env, 'ENABLE_SUGGEST_TRENDING', true);
    this.enableRecent = this.getBool(env, 'ENABLE_SUGGEST_RECENT', true);
    this.enablePopular = this.getBool(env, 'ENABLE_SUGGEST_POPULAR', true);
    this.enableSubjectSuggestions = this.getBool(env, 'ENABLE_SUGGEST_SUBJECT', true);
    this.enableTeacherSuggestions = this.getBool(env, 'ENABLE_SUGGEST_TEACHER', true);
    this.enableAiSuggestions = this.getBool(env, 'ENABLE_SUGGEST_AI', false);
  }

  private getBool(env: any, key: string, defaultValue: boolean): boolean {
    if (!env) return defaultValue;
    const value = env[key] !== undefined ? env[key] : env[`SEARCH_SUGGEST_${key}`];
    if (value !== undefined && value !== null) {
      if (typeof value === 'boolean') return value;
      return String(value).toLowerCase() === 'true';
    }
    return defaultValue;
  }
}
