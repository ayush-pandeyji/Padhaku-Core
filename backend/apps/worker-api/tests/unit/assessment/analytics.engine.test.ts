import { describe, expect, it } from 'vitest';
import { AnalyticsEngine } from '../../../src/assessment/services/analytics.engine';
import type {
  AttemptResponseEntity,
  QuizQuestionEntity,
} from '../../../src/assessment/types/assessment.types';

describe('AnalyticsEngine', () => {
  const analyticsEngine = new AnalyticsEngine();

  const mockQuestions: QuizQuestionEntity[] = [
    {
      id: 'q-100',
      questionType: 'single_choice',
      questionBody: 'DBMS Q1',
      topicId: 'top-dbms',
      difficulty: 'easy',
      marks: 4,
      negativeMarks: 1,
      source: 'teacher',
      status: 'approved',
      version: 1,
      createdAt: 'now',
      updatedAt: 'now',
    },
    {
      id: 'q-101',
      questionType: 'single_choice',
      questionBody: 'OS Q1',
      topicId: 'top-os',
      difficulty: 'hard',
      marks: 4,
      negativeMarks: 1,
      source: 'teacher',
      status: 'approved',
      version: 1,
      createdAt: 'now',
      updatedAt: 'now',
    },
  ];

  const mockResponses: AttemptResponseEntity[] = [
    {
      id: 'resp-1',
      attemptId: 'att-1',
      questionId: 'q-100',
      userResponse: 'opt-1',
      isBookmarked: false,
      isMarkedForReview: false,
      timeSpentSeconds: 30,
      isCorrect: true,
      marksAwarded: 4,
      createdAt: 'now',
      updatedAt: 'now',
    },
    {
      id: 'resp-2',
      attemptId: 'att-1',
      questionId: 'q-101',
      userResponse: 'opt-2',
      isBookmarked: false,
      isMarkedForReview: false,
      timeSpentSeconds: 90,
      isCorrect: false,
      marksAwarded: -1,
      createdAt: 'now',
      updatedAt: 'now',
    },
  ];

  it('should calculate accuracy percentage and average time per question', () => {
    const analytics = analyticsEngine.generateAnalytics(mockQuestions, mockResponses);

    expect(analytics.accuracyPercentage).toBe(50.0); // 1 correct out of 2 = 50%
    expect(analytics.averageTimePerQuestionSeconds).toBe(60.0); // (30 + 90) / 2 = 60s
    expect(analytics.strongTopics).toContain('top-dbms');
    expect(analytics.weakTopics).toContain('top-os');
  });
});
