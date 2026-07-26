// src/modules/learn/services/RevisionAssistant.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { LearnRepository } from '../repositories/LearnRepository';

export class RevisionAssistant {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: LearnRepository,
  ) {}

  /**
   * Schedules a revision session.
   */
  async triggerRevision(studentId: string, subject: string, type: 'daily' | 'weekly' | 'countdown' | 'rapid'): Promise<{ message: string; revisionCount: number }> {
    this.logger.info('RevisionAssistant: triggering revision', { studentId, subject, type });

    // Save revision record in database
    await this.repository.recordRevision(studentId, subject, type);

    // Fetch count
    const count = await this.repository.getRevisionCount(studentId, subject, type);

    return {
      message: `Successfully completed ${type} revision for subject: ${subject}.`,
      revisionCount: count,
    };
  }
}
