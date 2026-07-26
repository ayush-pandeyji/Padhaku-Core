// src/modules/competitive/services/RevisionEngine.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { CompetitiveRepository } from '../repositories/CompetitiveRepository';
import type { CompetitiveQuizEngine } from './CompetitiveQuizEngine';

export class RevisionEngine {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: CompetitiveRepository,
    private readonly quizEngine: CompetitiveQuizEngine,
  ) {}

  /**
   * Generates a revision quiz targeting weak topics.
   */
  async generateWeakTopicQuiz(studentId: string, subject: string, apiKey?: string): Promise<{ quizId: string; questions: any[] }> {
    this.logger.info('RevisionEngine: generating weak topic revision quiz', { studentId, subject });

    // Fetch student's knowledge profile to find high learning gap topics
    const profiles = await this.repository.getStudentKnowledgeProfiles(studentId, subject);
    const weakProfiles = profiles.filter(p => p.learningGapScore > 0.4);
    const targetTopics = weakProfiles.map(p => p.topic);

    return this.quizEngine.generateQuiz({
      subject,
      source: 'mixed',
      difficulty: 'adaptive',
      selectionType: 'weak_area',
      numQuestions: 5,
      studentId,
      title: `Revision Quiz: ${subject} (Weak Topics)`,
      options: {
        topics: targetTopics.length > 0 ? targetTopics : [subject],
        negativeMarking: true,
      },
    }, apiKey);
  }

  /**
   * Generates daily/weekly challenges.
   */
  async generateChallenge(
    studentId: string,
    subject: string,
    type: 'daily' | 'weekly' | 'mock',
    apiKey?: string,
  ): Promise<{ quizId: string; questions: any[] }> {
    this.logger.info('RevisionEngine: generating challenge', { studentId, type });

    return this.quizEngine.generateQuiz({
      subject,
      source: 'pyq',
      difficulty: 'hard',
      selectionType: 'smart_ai',
      numQuestions: type === 'daily' ? 5 : type === 'weekly' ? 15 : 25,
      studentId,
      title: `${type.toUpperCase()} Timed Challenge: ${subject}`,
      options: {
        durationMinutes: type === 'daily' ? 10 : type === 'weekly' ? 30 : 60,
        negativeMarking: true,
      },
    }, apiKey);
  }
}
