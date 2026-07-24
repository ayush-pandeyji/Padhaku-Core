// src/modules/ai/content/quality/BasicContentQualityChecker.ts
import type { IContentQualityChecker } from './IContentQualityChecker';

/**
 * Simple implementation of a content quality checker.
 * Provides a naive quality score based on length and profanity detection.
 */
export class BasicContentQualityChecker implements IContentQualityChecker {
  private readonly MIN_LENGTH = 50; // minimum chars for acceptable content
  private readonly PROHIBITED_WORDS = ['spam', 'offensive', 'banned'];

  async evaluate(content: string): Promise<{ score: number }> {
    if (!content) return { score: 0 };
    const lengthScore = Math.min(content.length / 500, 1);
    const lower = content.toLowerCase();
    const hasProhibited = this.PROHIBITED_WORDS.some((w) => lower.includes(w));
    const profanityScore = hasProhibited ? 0 : 1;
    const combined = 0.7 * lengthScore + 0.3 * profanityScore;
    return { score: Number(combined.toFixed(2)) };
  }
}
