// src/modules/competitive/services/AdaptiveQuizService.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { CompetitiveRepository } from '../repositories/CompetitiveRepository';
import type { StudentKnowledgeProfile } from '../types/competitive.types';

export class AdaptiveQuizService {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: CompetitiveRepository,
  ) {}

  /**
   * Estimates student knowledge and updates their mastery/confidence profile.
   */
  async updateStudentProfile(
    studentId: string,
    subject: string,
    chapter: string,
    topic: string,
    performance: { isCorrect: boolean; timeSpentSeconds: number },
  ): Promise<StudentKnowledgeProfile> {
    this.logger.info('AdaptiveQuizService: updating student profile', { studentId, subject, topic });

    // Fetch existing profiles
    const profiles = await this.repository.getStudentKnowledgeProfiles(studentId, subject);
    let profile = profiles.find(p => p.chapter === chapter && p.topic === topic);

    let currentMastery = 0.5;
    let currentConfidence = 0.5;
    let currentGap = 0.5;
    let currentForgetting = 0.1;

    if (profile) {
      currentMastery = profile.masteryScore;
      currentConfidence = profile.confidenceScore;
      currentGap = profile.learningGapScore;
      currentForgetting = profile.forgettingProbability;
    }

    // Recalculate based on current response
    if (performance.isCorrect) {
      currentMastery = Math.min(1.0, currentMastery + 0.1);
      currentConfidence = Math.min(1.0, currentConfidence + 0.15);
      currentGap = Math.max(0.0, currentGap - 0.1);
      currentForgetting = Math.max(0.0, currentForgetting - 0.05); // memory refreshed
    } else {
      currentMastery = Math.max(0.0, currentMastery - 0.1);
      currentConfidence = Math.max(0.0, currentConfidence - 0.1);
      currentGap = Math.min(1.0, currentGap + 0.15);
      currentForgetting = Math.min(1.0, currentForgetting + 0.1); // forgetting chance increases
    }

    const updatedProfile = await this.repository.upsertStudentKnowledgeProfile({
      id: profile?.id ?? crypto.randomUUID(),
      studentId,
      subject,
      chapter,
      topic,
      masteryScore: currentMastery,
      confidenceScore: currentConfidence,
      learningGapScore: currentGap,
      forgettingProbability: currentForgetting,
      lastReviewedAt: new Date().toISOString(),
    });

    return updatedProfile;
  }

  /**
   * Determines the difficulty for the next question adaptive loop.
   */
  async determineNextDifficulty(
    studentId: string,
    subject: string,
    lastQuestionDifficulty: 'easy' | 'medium' | 'hard' | 'expert',
    wasCorrect: boolean,
  ): Promise<'easy' | 'medium' | 'hard' | 'expert'> {
    this.logger.info('AdaptiveQuizService: determining next difficulty', { studentId, wasCorrect });

    const difficulties: Array<'easy' | 'medium' | 'hard' | 'expert'> = ['easy', 'medium', 'hard', 'expert'];
    let currentIndex = difficulties.indexOf(lastQuestionDifficulty);

    if (wasCorrect) {
      // Step up difficulty if possible
      currentIndex = Math.min(difficulties.length - 1, currentIndex + 1);
    } else {
      // Step down difficulty if possible
      currentIndex = Math.max(0, currentIndex - 1);
    }

    return difficulties[currentIndex];
  }

  /**
   * Recommends topics for revision based on forgetting probability and learning gaps.
   */
  async getTopicRecommendations(studentId: string, subject: string): Promise<string[]> {
    const profiles = await this.repository.getStudentKnowledgeProfiles(studentId, subject);
    
    // Sort by forgetting probability desc and mastery asc
    const sorted = [...profiles].sort((a, b) => {
      if (b.forgettingProbability !== a.forgettingProbability) {
        return b.forgettingProbability - a.forgettingProbability;
      }
      return a.masteryScore - b.masteryScore;
    });

    return sorted.slice(0, 3).map(p => p.topic);
  }
}
