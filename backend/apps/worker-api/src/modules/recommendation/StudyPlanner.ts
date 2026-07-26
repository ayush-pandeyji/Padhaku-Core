// src/modules/recommendation/StudyPlanner.ts
import type { StudentProfile, StudyPlan, StudyPlanItem } from './types/recommendation.types';
import { PersonalizationEngine } from './PersonalizationEngine';

export class StudyPlanner {
  /**
   * Generates a study schedule structured by the requested layout pattern.
   */
  public static generatePlan(
    profile: StudentProfile,
    planType: 'daily' | 'weekly' | 'monthly' | 'exam_countdown' | 'gtu_revision' | 'gate_revision',
  ): StudyPlan {
    const adjustments = PersonalizationEngine.getAdjustments(profile);
    const dailyAllocation = profile.studyTimeMinutesPerDay * adjustments.timeAllocationMultiplier;

    const schedule: StudyPlanItem[] = [];

    if (planType === 'daily') {
      schedule.push({
        dayNumber: 1,
        title: 'Core Topic Conceptualization',
        durationMinutes: Math.round(dailyAllocation * 0.6),
        suggestedAction: `Study notes on ${profile.weakTopics[0] || 'Core Subject'}`,
        topics: [profile.weakTopics[0] || 'General Theory'],
      });
      schedule.push({
        dayNumber: 1,
        title: 'Validation & Assessment',
        durationMinutes: Math.round(dailyAllocation * 0.4),
        suggestedAction: `Practice MCQs focusing on difficulty: ${adjustments.recommendedDifficulty}`,
        topics: [profile.weakTopics[0] || 'General Practice'],
      });
    } else if (
      planType === 'weekly' ||
      planType === 'gtu_revision' ||
      planType === 'gate_revision'
    ) {
      const daysCount = 7;
      for (let day = 1; day <= daysCount; day++) {
        if (day % 2 !== 0) {
          schedule.push({
            dayNumber: day,
            title: `Deep-Dive Session ${Math.ceil(day / 2)}`,
            durationMinutes: Math.round(dailyAllocation),
            suggestedAction: `Solve PYQs on ${profile.weakTopics[day % profile.weakTopics.length] || 'Engineering Fundamentals'}`,
            topics: [profile.weakTopics[day % profile.weakTopics.length] || 'Revision'],
          });
        } else {
          schedule.push({
            dayNumber: day,
            title: `Review & Re-calibrate ${day / 2}`,
            durationMinutes: Math.round(dailyAllocation * 0.7),
            suggestedAction: `Review formula sheets and run a diagnostic mock test`,
            topics: [profile.strongTopics[day % profile.strongTopics.length] || 'Core Review'],
          });
        }
      }
    } else if (planType === 'monthly') {
      const weeks = 4;
      for (let wk = 1; wk <= weeks; wk++) {
        schedule.push({
          dayNumber: wk,
          title: `Milestone Week ${wk} Pacing`,
          durationMinutes: Math.round(dailyAllocation * 5), // Weekly sum representation
          suggestedAction: `Consolidate units using ${adjustments.recommendedDifficulty} difficulty checklists`,
          topics: profile.weakTopics,
        });
      }
    } else if (planType === 'exam_countdown') {
      // Last 30-day countdown strategy split into 3 blocks of 10 days
      schedule.push({
        dayNumber: 1,
        title: 'Phase I: Weak Syllabus Ingestion (Days 1-10)',
        durationMinutes: Math.round(dailyAllocation),
        suggestedAction: 'Review remaining concepts and outline missing topics.',
        topics: profile.weakTopics,
      });
      schedule.push({
        dayNumber: 11,
        title: 'Phase II: Dynamic MCQ & PYQ Practice (Days 11-20)',
        durationMinutes: Math.round(dailyAllocation * 1.2),
        suggestedAction: 'Solve historical question papers under exam conditions.',
        topics: [...profile.weakTopics, ...profile.strongTopics],
      });
      schedule.push({
        dayNumber: 21,
        title: 'Phase III: Formula Recap & Strategy Pacing (Days 21-30)',
        durationMinutes: Math.round(dailyAllocation * 0.8),
        suggestedAction: 'Review formula sheets and take full length mock tests.',
        topics: profile.strongTopics,
      });
    }

    return {
      id: `plan-${crypto.randomUUID()}`,
      userId: profile.userId,
      planType,
      createdAt: new Date().toISOString(),
      schedule,
    };
  }
}
