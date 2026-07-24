// src/modules/ai/content/formatter/IContentFormatter.ts
/**
 * Formatter interface for converting raw LLM output into the final formatted string.
 * The formatted string is later wrapped in a ContentResponse by the generator.
 */
export interface IContentFormatter {
  /**
   * Format the raw output from the LLM.
   * @param rawOutput - The raw string returned by the AI model.
   * @returns A formatted string ready to be placed into ContentResponse.content.
   */
  format(rawOutput: string): Promise<string>;
}
