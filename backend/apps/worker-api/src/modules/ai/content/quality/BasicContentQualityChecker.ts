// src/modules/ai/content/quality/BasicContentQualityChecker.ts
import { injectable } from 'tsyringe';

/**
 * Very simple quality checker that evaluates the generated raw string.
 * In a real system this would run profanity filters, length checks,
 * readability scoring, etc. Here we provide a placeholder that returns
 * a score between 0 and 1 based on the length of the output.
 */
@injectable()
export class BasicContentQualityChecker {
  evaluate(content: string): { score: number } {
    if (!content) return { score: 0 };
    const length = content.length;
    // Simple heuristic: longer (but not too long) content gets higher score.
    const score = Math.min(1, Math.max(0, (length - 50) / 450));
    return { score };
  }
}
