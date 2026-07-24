// src/modules/ai/content/quality/IContentQualityChecker.ts
export interface IContentQualityChecker {
  /**
   * Evaluate the quality of formatted content.
   * @param content - The formatted content string.
   * @returns An object containing a qualityScore between 0 and 1.
   */
  evaluate(content: string): Promise<{ score: number }>;
}
