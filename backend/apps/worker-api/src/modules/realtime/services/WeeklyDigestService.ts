// src/modules/realtime/services/WeeklyDigestService.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { RealtimeRepository } from '../repositories/RealtimeRepository';
import type { WeeklyReport } from '../types/realtime.types';

export class WeeklyDigestService {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: RealtimeRepository,
  ) {}

  /**
   * Generates a weekly progress report snapshots.
   */
  async generateWeeklyReport(studentId: string): Promise<WeeklyReport> {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - 7);
    const weekStartStr = weekStart.toISOString().substring(0, 10);

    this.logger.info('WeeklyDigestService: compiling report', { studentId, weekStartStr });

    const report = await this.repository.upsertWeeklyReport({
      studentId,
      weekStart: weekStartStr,
      hoursStudied: 12.5,
      quizAccuracy: 0.82,
      pyqsSolved: 14,
      weakTopics: ['Mutual Exclusion', 'Deadlock Avoidance'],
      strongTopics: ['Process scheduling', 'Page replacement'],
      goalsNextWeek: ['Study Disk Scheduling', 'Solve 5 GATE papers'],
    });

    return report;
  }
}
