// src/modules/learn/services/StudyPlannerService.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { LearnRepository } from '../repositories/LearnRepository';
import type { StudentStudyPlan } from '../types/learn.types';

export class StudyPlannerService {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository: LearnRepository,
  ) {}

  /**
   * Generates or retrieves an active study plan.
   */
  async generateStudyPlan(
    studentId: string,
    planType: StudentStudyPlan['planType'],
    targetExam?: string,
    targetDate?: string,
  ): Promise<StudentStudyPlan> {
    this.logger.info('StudyPlannerService: generating plan', { studentId, planType });

    // Build plan outline
    const dailyTasks = [
      { task: `Complete revision of Chapter 1 concepts`, done: false, targetMinutes: 45 },
      { task: `Solve 5 PYQ numericals for ${targetExam || 'General'}`, done: false, targetMinutes: 60 },
      { task: `Take 10 questions practice quiz`, done: false, targetMinutes: 15 },
    ];

    const weeklyGoals = [
      `Master Unit 1 syllabus`,
      `Achieve > 80% accuracy in revision quizzes`,
    ];

    const plan = await this.repository.upsertStudyPlan({
      studentId,
      planType,
      dailyTasks,
      weeklyGoals,
      status: 'active',
      missedDaysCount: 0,
    });

    return plan;
  }

  /**
   * Automatically rebalances plan tasks if missed study days are registered.
   */
  async triggerPlanRebalance(studentId: string): Promise<StudentStudyPlan | null> {
    this.logger.info('StudyPlannerService: triggering auto-rebalance', { studentId });

    const active = await this.repository.getActiveStudyPlan(studentId);
    if (!active) return null;

    // Increment missed days and dynamically double daily task target minutes or split them
    const newMissedCount = active.missedDaysCount + 1;
    const rebalancedTasks = active.dailyTasks.map(t => ({
      ...t,
      // Distribute load: increase target time to catch up
      targetMinutes: Math.min(180, Math.ceil(t.targetMinutes * 1.25)),
    }));

    const updated = await this.repository.upsertStudyPlan({
      studentId,
      planType: active.planType,
      dailyTasks: rebalancedTasks,
      weeklyGoals: active.weeklyGoals,
      status: 'active',
      missedDaysCount: newMissedCount,
      lastRebalancedAt: new Date().toISOString(),
    });

    return updated;
  }
}
