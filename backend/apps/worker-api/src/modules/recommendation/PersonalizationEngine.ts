// src/modules/recommendation/PersonalizationEngine.ts
import type { StudentProfile } from './types/recommendation.types';

export interface PersonalizationAdjustment {
  recommendedDifficulty: 'easy' | 'medium' | 'hard' | 'expert';
  suggestedRevisionIntervalDays: number;
  timeAllocationMultiplier: number;
  cognitivePacing: string;
}

/**
 * PersonalizationEngine analyzes student pacing, learning speed, and performance history,
 * adapting core study parameters to optimize retention.
 */
export class PersonalizationEngine {

  /**
   * Computes personalized pacing configurations based on history telemetry.
   */
  public static getAdjustments(profile: StudentProfile): PersonalizationAdjustment {
    let recommendedDifficulty: 'easy' | 'medium' | 'hard' | 'expert' = 'medium';
    let suggestedRevisionIntervalDays = profile.revisionFrequencyDays;
    let timeAllocationMultiplier = 1.0;
    let cognitivePacing = 'Standard progression';

    // 1. Learning Speed Adjustments
    if (profile.learningSpeed === 'fast') {
      timeAllocationMultiplier = 0.8;
      cognitivePacing = 'Accelerated conceptual mapping';
    } else if (profile.learningSpeed === 'slow') {
      timeAllocationMultiplier = 1.4;
      cognitivePacing = 'Step-by-step conceptual walkthroughs';
    }

    // 2. Performance-Based Calibration
    if (profile.quizAccuracy >= 0.85) {
      recommendedDifficulty = 'hard';
      suggestedRevisionIntervalDays += 2; // Can review less frequently due to high retention
      cognitivePacing += ' with challenging problem-solving modules';
    } else if (profile.quizAccuracy < 0.60) {
      recommendedDifficulty = 'easy';
      suggestedRevisionIntervalDays = Math.max(3, suggestedRevisionIntervalDays - 3); // Review more frequently
      cognitivePacing += ' with remedial fundamental notes';
    }

    // 3. Exam calibration shifts
    if (profile.exam === 'GATE' && recommendedDifficulty !== 'easy') {
      recommendedDifficulty = 'expert';
      cognitivePacing += ' matching GATE high cognitive demand';
    }

    return {
      recommendedDifficulty,
      suggestedRevisionIntervalDays,
      timeAllocationMultiplier,
      cognitivePacing,
    };
  }
}
