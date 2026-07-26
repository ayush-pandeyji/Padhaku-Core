// src/modules/learn/services/RecommendationEngine.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { LearnRepository } from '../repositories/LearnRepository';
import type { StudentRecommendation } from '../types/learn.types';

export class RecommendationEngine {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: LearnRepository,
  ) {}

  /**
   * Generates resource recommendations targeting student's high-gap areas.
   */
  async generateRecommendations(studentId: string, subject: string): Promise<StudentRecommendation[]> {
    this.logger.info('RecommendationEngine: compiling recommendations', { studentId, subject });

    // Fetch active gap analysis
    const gap = await this.repository.getLearningGap(studentId, subject);
    const weakChapter = gap?.weakChapters?.[0] || 'Synchronization';

    const recommendationList: StudentRecommendation[] = [];

    // 1. Recommend a PYQ targeting weak chapter
    const rec1 = await this.repository.createRecommendation({
      studentId,
      recommendationType: 'pyq',
      itemId: `pyq_${crypto.randomUUID().substring(0, 8)}`,
      title: `Solve ${weakChapter} PYQ Paper Questions`,
      reasoning: `Targeting weak accuracy in chapter: ${weakChapter}.`,
      confidenceScore: 0.95,
    });
    recommendationList.push(rec1);

    // 2. Recommend a Quiz targeting weak concepts
    const rec2 = await this.repository.createRecommendation({
      studentId,
      recommendationType: 'quiz',
      itemId: `quiz_${crypto.randomUUID().substring(0, 8)}`,
      title: `Take ${weakChapter} Advanced Quiz Challenge`,
      reasoning: `Recommended to increase confidence score in ${weakChapter}.`,
      confidenceScore: 0.90,
    });
    recommendationList.push(rec2);

    return recommendationList;
  }
}
