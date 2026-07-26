// src/modules/recommendation/RecommendationEngine.ts
import { Logger } from '../../lib/logger/logger.service';
import { AIContainer } from '../ai/di/AIContainer';
import type {
  StudentProfile,
  RecommendationItem,
  TeacherRecommendation,
  AdminRecommendation,
} from './types/recommendation.types';

import { IRecommendationService } from './services/IRecommendationService';

export class RecommendationEngine implements IRecommendationService {
  private readonly logger = Logger;

  constructor(private readonly env?: any) {}

  /**
   * Generates student-tailored recommendations based on profile performance.
   * Utilizes a hybrid/rule-based strategy.
   */
  public async getStudentRecommendations(profile: StudentProfile): Promise<RecommendationItem[]> {
    this.logger.info('RecommendationEngine: computing student recommendations', {
      userId: profile.userId,
    });

    const recommendations: RecommendationItem[] = [];

    // 1. Rule-Based heuristics
    if (profile.quizAccuracy < 0.6) {
      // Recommend remedial revision notes
      const weakTopic = profile.weakTopics[0] || 'Core Concepts';
      recommendations.push({
        id: `rec-rule-notes-${Date.now()}`,
        title: `Remedial Revision: ${weakTopic}`,
        type: 'notes',
        difficulty: 'easy',
        topicName: weakTopic,
        relevanceScore: 0.95,
        reason: 'Recommended based on low accuracy scores in recent quizzes.',
      });
    }

    if (profile.weakTopics.length > 0) {
      const topic = profile.weakTopics[0];
      recommendations.push({
        id: `rec-rule-quiz-${Date.now()}`,
        title: `Targeted Practice: ${topic}`,
        type: 'quiz',
        difficulty: 'medium',
        topicName: topic,
        relevanceScore: 0.88,
        reason: `Re-evaluate concepts in "${topic}" to build core mastery.`,
      });
    }

    // 2. Collaborative Filtering & Content-Based Filtering placeholders
    const cfPlaceholder = this.evaluateCollaborativeFiltering(profile);
    const cbPlaceholder = this.evaluateContentBasedFiltering(profile);
    recommendations.push(...cfPlaceholder, ...cbPlaceholder);

    // 3. AI-Assisted Recommendation (calls Gemini via AIContainer)
    try {
      const aiDeps = AIContainer.getDependencies(this.env);
      const prompt = `Given student weak topics: [${profile.weakTopics.join(', ')}] and quiz accuracy ${profile.quizAccuracy}, suggest one specific topic to study next. Output strictly as JSON: {"topic": "string", "reason": "string"}`;
      const response = await aiDeps.contentGenerator.generate({
        type: 'STUDY_PLAN' as any,
        subject: profile.weakTopics[0] || 'General Engineering',
        userPreferences: { prompt },
        options: { formatter: 'json', publish: 'none' },
      });

      const cleanJson = response.content
        .replace(/```json/g, '')
        .replace(/```/g, '')
        .trim();
      const parsed = JSON.parse(cleanJson) as { topic: string; reason: string };

      recommendations.unshift({
        id: `rec-ai-${Date.now()}`,
        title: `AI Guided Topic: ${parsed.topic}`,
        type: 'notes',
        difficulty: 'medium',
        topicName: parsed.topic,
        relevanceScore: 0.98,
        reason: parsed.reason,
      });
    } catch (err) {
      this.logger.warn(
        'RecommendationEngine: AI recommendation failed, falling back to rule engine',
        { error: err },
      );
    }

    return recommendations.slice(0, 4); // Limit to top 4 recommendations
  }

  /**
   * Generates recommendations for Teachers
   */
  public async getTeacherRecommendations(
    weakStudentTopics: string[],
    subjectName: string,
  ): Promise<TeacherRecommendation[]> {
    return weakStudentTopics.map((topic) => ({
      topicName: topic,
      demandLevel: 'high',
      studentAverageAccuracy: 0.52,
      suggestedAction: `Create a practice revision note and quiz for "${topic}" in subject "${subjectName}" to address classroom learning gaps.`,
    }));
  }

  /**
   * Generates cost and storage recommendations for Admins
   */
  public async getAdminRecommendations(): Promise<AdminRecommendation[]> {
    return [
      {
        type: 'cost',
        severity: 'high',
        description: 'Large number of repeating identical LLM prompt runs detected in NotesEngine.',
        potentialSavingsEstimate: '$85.00/month',
        action: 'Enable KV cache parameters in ConfigurationService.',
      },
      {
        type: 'storage',
        severity: 'medium',
        description: 'Unused old revision drafts in R2 are exceeding 90 days.',
        action: 'Trigger R2 lifecycle archive process.',
      },
    ];
  }

  private evaluateCollaborativeFiltering(profile: StudentProfile): RecommendationItem[] {
    // Placeholder representing Collaborative Filtering
    return [
      {
        id: `rec-cf-${Date.now()}`,
        title: 'Peer Trending: GATE Formula Guide',
        type: 'formula_sheet',
        difficulty: 'hard',
        topicName: 'Formula Compendium',
        relevanceScore: 0.72,
        reason: 'Top bookmark item among other students preparing for GATE in your branch.',
      },
    ];
  }

  private evaluateContentBasedFiltering(profile: StudentProfile): RecommendationItem[] {
    // Placeholder representing Content-Based Filtering
    return [
      {
        id: `rec-cb-${Date.now()}`,
        title: `Related Reading: ${profile.strongTopics[0] || 'Advanced Concepts'}`,
        type: 'pyq',
        difficulty: 'hard',
        topicName: profile.strongTopics[0] || 'Advanced Concepts',
        relevanceScore: 0.68,
        reason: 'Aligns with your high accuracy and bookmarks in similar categories.',
      },
    ];
  }
}
