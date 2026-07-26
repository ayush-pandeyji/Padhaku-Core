// src/modules/learn/services/LearningGapEngine.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { LearnRepository } from '../repositories/LearnRepository';
import type { StudentLearningGap, StudentMasteryScore } from '../types/learn.types';

export class LearningGapEngine {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: LearnRepository,
  ) {}

  /**
   * Evaluates student metrics and updates their learning gap state.
   */
  async evaluateGaps(studentId: string, subject: string): Promise<StudentLearningGap> {
    this.logger.info('LearningGapEngine: calculating gaps', { studentId, subject });

    // Fetch mastery records
    const masteries = await this.repository.getMasteryScores(studentId, subject);
    
    // Aggregate weak chapters where mastery < 0.6
    const weakChapters = masteries.filter(m => m.masteryScore < 0.6).map(m => m.chapter);
    const weakConcepts = weakChapters.map(ch => `${ch} Core Concepts`);

    // Determine probabilities based on average mastery
    const averageMastery = masteries.length > 0
      ? masteries.reduce((sum, m) => sum + m.masteryScore, 0) / masteries.length
      : 0.5;

    const passingProbability = Math.min(1.0, averageMastery * 1.2);
    const distinctionProbability = Math.max(0.0, (averageMastery - 0.4) * 1.5);
    const forgettingProbability = Math.max(0.0, 1.0 - averageMastery);

    const gap = await this.repository.upsertLearningGap({
      studentId,
      subject,
      weakChapters: weakChapters.length > 0 ? weakChapters : ['Memory Allocation'],
      weakConcepts: weakConcepts.length > 0 ? weakConcepts : ['Dynamic Allocation Problems'],
      weakFormulas: ['Page Table Address Ratio Formula'],
      weakNumericalSkills: averageMastery < 0.5 ? 4 : 2, // 1 to 5 scale
      weakTheorySkills: averageMastery < 0.5 ? 3 : 1,
      passingProbability,
      distinctionProbability,
      forgettingProbability,
    });

    return gap;
  }

  /**
   * Updates mastery score metrics directly.
   */
  async updateMastery(
    studentId: string,
    subject: string,
    chapter: string,
    score: number,
  ): Promise<StudentMasteryScore> {
    return this.repository.upsertMasteryScore({
      studentId,
      subject,
      chapter,
      masteryScore: score,
      confidenceScore: score * 0.9,
    });
  }
}
