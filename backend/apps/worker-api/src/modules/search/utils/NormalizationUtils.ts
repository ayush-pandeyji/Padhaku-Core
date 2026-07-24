/**
 * Normalization utilities for pre-processing search terms and strings.
 * Includes lowercase normalization, space removal, accent removal, unicode normalization,
 * tokenization, and placeholders for stemming, synonyms, and multilingual translation.
 */
export class NormalizationUtils {
  /**
   * Trims whitespace.
   */
  public static trim(text: string): string {
    return text.trim();
  }

  /**
   * Replaces consecutive spaces, tabs, and newlines with a single space.
   */
  public static removeDuplicateSpaces(text: string): string {
    return text.replace(/\s+/g, ' ');
  }

  /**
   * Converts string to lowercase.
   */
  public static lowercase(text: string): string {
    return text.toLowerCase();
  }

  /**
   * Normalizes Unicode representation (NFKC compatibility decomposition and composition).
   */
  public static unicodeNormalize(text: string): string {
    return text.normalize('NFKC');
  }

  /**
   * Strips accents and diacritical marks from standard characters.
   */
  public static removeAccents(text: string): string {
    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }

  /**
   * Tokenizes search input by splitting on spaces, hyphens, and common punctuation.
   */
  public static prepareTokens(text: string): string[] {
    if (!text) return [];
    return text
      .split(/[\s,\.\-\/\:\?\#\!_\(\)\[\]\{\}]+/)
      .map((t) => this.trim(t))
      .filter((t) => t.length > 0);
  }

  /**
   * Placeholder for future linguistic stemming (e.g. Porter Stemmer).
   */
  public static stem(token: string): string {
    // Future stemming support placeholder - returns token unmodified
    return token;
  }

  /**
   * Placeholder for future synonym expansion (e.g. mapping synonyms/abbreviations).
   */
  public static expandSynonyms(tokens: string[]): string[] {
    // Future synonym support placeholder - returns tokens unmodified
    return tokens;
  }

  /**
   * Placeholder for future multilingual translation or language mapping.
   */
  public static translateMultilingual(text: string, _locale?: string): string {
    // Future multilingual support placeholder - returns text unmodified
    return text;
  }

  /**
   * Orchestrates the standard query normalization workflow.
   */
  public static normalizeQuery(text: string): string {
    if (!text) return '';
    let normalized = this.unicodeNormalize(text);
    normalized = this.removeAccents(normalized);
    normalized = this.lowercase(normalized);
    normalized = this.removeDuplicateSpaces(normalized);
    normalized = this.trim(normalized);
    return normalized;
  }
}
