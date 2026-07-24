// tests/unit/recommendation/recommendation.test.ts
import { describe, it, expect } from 'vitest';
import { Hono } from 'hono';
import { PersonalizationEngine } from '../../../src/modules/recommendation/PersonalizationEngine';
import { StudyPlanner } from '../../../src/modules/recommendation/StudyPlanner';
import { StudentProfile } from '../../../src/modules/recommendation/types/recommendation.types';
import { recommendationRoutes } from '../../../src/modules/recommendation/routes/recommendation.routes';

describe('Recommendation & Personalization Engine Tests', () => {
  
  const mockProfile: StudentProfile = {
    userId: 'std-892',
    branch: 'CSE',
    semester: 5,
    department: 'Computer Science',
    exam: 'GATE',
    studyTimeMinutesPerDay: 120,
    learningSpeed: 'fast',
    bookmarks: [],
    downloadsCount: 5,
    searchHistory: [],
    weakTopics: ['Data Structures', 'Operating Systems'],
    strongTopics: ['Computer Networks'],
    quizAccuracy: 0.55,
    revisionFrequencyDays: 7,
    previousPerformanceScore: 0.60
  };

  it('should adjust cognitive difficulty pacing dynamically', () => {
    // With quizAccuracy < 0.60 and exam == GATE, recommendedDifficulty should adapt
    const adjustments = PersonalizationEngine.getAdjustments(mockProfile);
    expect(adjustments.timeAllocationMultiplier).toBe(0.8); // fast learner
    expect(adjustments.recommendedDifficulty).toBe('easy'); // low quizAccuracy wins over exam default
  });

  it('should generate personalized study plans', () => {
    const dailyPlan = StudyPlanner.generatePlan(mockProfile, 'daily');
    expect(dailyPlan.planType).toBe('daily');
    expect(dailyPlan.schedule.length).toBe(2);
    expect(dailyPlan.schedule[0].durationMinutes).toBeGreaterThan(0);
  });

  it('should register and run routes', async () => {
    const app = new Hono();
    app.route('/recs', recommendationRoutes);

    const res = await app.request('/recs/student', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(mockProfile)
    });
    expect(res.status).toBe(200);

    const data = (await res.json()) as any;
    expect(data.success).toBe(true);
    expect(data.data.recommendations).toBeDefined();
  });
});
