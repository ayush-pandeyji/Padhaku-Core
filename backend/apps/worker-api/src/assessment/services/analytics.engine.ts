import type { AttemptResponseEntity, QuizQuestionEntity } from '../types/assessment.types';

export interface AssessmentAnalytics {
  accuracyPercentage: number;
  averageTimePerQuestionSeconds: number;
  totalTimeSpentSeconds: number;
  topicBreakdown: Record<string, { total: number; correct: number; accuracy: number }>;
  difficultyBreakdown: Record<string, { total: number; correct: number; accuracy: number }>;
  weakTopics: string[];
  strongTopics: string[];
}

export class AnalyticsEngine {
  public generateAnalytics(
    questions: QuizQuestionEntity[],
    responses: AttemptResponseEntity[],
  ): AssessmentAnalytics {
    const questionMap = new Map<string, QuizQuestionEntity>(questions.map((q) => [q.id, q]));
    const topicMap: Record<string, { total: number; correct: number }> = {};
    const difficultyMap: Record<string, { total: number; correct: number }> = {};

    let totalTimeSpent = 0;
    let attemptedCount = 0;
    let correctCount = 0;

    for (const resp of responses) {
      totalTimeSpent += resp.timeSpentSeconds || 0;
      const question = questionMap.get(resp.questionId);
      if (!question) continue;

      const difficulty = question.difficulty || 'medium';
      const topic = question.topicId || 'general';

      if (!topicMap[topic]) topicMap[topic] = { total: 0, correct: 0 };
      if (!difficultyMap[difficulty]) difficultyMap[difficulty] = { total: 0, correct: 0 };

      topicMap[topic].total++;
      difficultyMap[difficulty].total++;

      if (resp.isCorrect !== null && resp.userResponse) {
        attemptedCount++;
        if (resp.isCorrect) {
          correctCount++;
          topicMap[topic].correct++;
          difficultyMap[difficulty].correct++;
        }
      }
    }

    const accuracyPercentage =
      attemptedCount > 0 ? Number(((correctCount / attemptedCount) * 100).toFixed(2)) : 0;

    const avgTime =
      responses.length > 0 ? Number((totalTimeSpent / responses.length).toFixed(1)) : 0;

    const topicBreakdown: Record<string, { total: number; correct: number; accuracy: number }> = {};
    const weakTopics: string[] = [];
    const strongTopics: string[] = [];

    for (const [topic, data] of Object.entries(topicMap)) {
      const acc = data.total > 0 ? Number(((data.correct / data.total) * 100).toFixed(2)) : 0;
      topicBreakdown[topic] = { total: data.total, correct: data.correct, accuracy: acc };
      if (acc < 50) weakTopics.push(topic);
      if (acc >= 75) strongTopics.push(topic);
    }

    const difficultyBreakdown: Record<
      string,
      { total: number; correct: number; accuracy: number }
    > = {};
    for (const [diff, data] of Object.entries(difficultyMap)) {
      const acc = data.total > 0 ? Number(((data.correct / data.total) * 100).toFixed(2)) : 0;
      difficultyBreakdown[diff] = { total: data.total, correct: data.correct, accuracy: acc };
    }

    return {
      accuracyPercentage,
      averageTimePerQuestionSeconds: avgTime,
      totalTimeSpentSeconds: totalTimeSpent,
      topicBreakdown,
      difficultyBreakdown,
      weakTopics,
      strongTopics,
    };
  }
}
