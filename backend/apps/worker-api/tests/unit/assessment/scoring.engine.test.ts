import { describe, expect, it } from 'vitest';
import { ScoringEngine } from '../../../src/assessment/services/scoring.engine';
import type { QuizQuestionEntity } from '../../../src/assessment/types/assessment.types';

describe('ScoringEngine', () => {
  const scoringEngine = new ScoringEngine();

  const singleChoiceQ: QuizQuestionEntity = {
    id: 'q-1',
    questionType: 'single_choice',
    questionBody: 'What is 2 + 2?',
    difficulty: 'easy',
    marks: 4,
    negativeMarks: 1,
    source: 'teacher',
    status: 'approved',
    version: 1,
    createdAt: 'now',
    updatedAt: 'now',
    options: [
      { id: 'opt-1', questionId: 'q-1', optionText: '3', isCorrect: false, orderIndex: 0 },
      { id: 'opt-2', questionId: 'q-1', optionText: '4', isCorrect: true, orderIndex: 1 },
    ],
  };

  const multiChoiceQ: QuizQuestionEntity = {
    id: 'q-2',
    questionType: 'multiple_choice',
    questionBody: 'Which are prime numbers?',
    difficulty: 'medium',
    marks: 4,
    negativeMarks: 1,
    source: 'teacher',
    status: 'approved',
    version: 1,
    createdAt: 'now',
    updatedAt: 'now',
    options: [
      { id: 'opt-a', questionId: 'q-2', optionText: '2', isCorrect: true, orderIndex: 0 },
      { id: 'opt-b', questionId: 'q-2', optionText: '3', isCorrect: true, orderIndex: 1 },
      { id: 'opt-c', questionId: 'q-2', optionText: '4', isCorrect: false, orderIndex: 2 },
    ],
  };

  it('should mark correct answer with positive marks for single choice MCQ', () => {
    const result = scoringEngine.evaluateResponse(singleChoiceQ, JSON.stringify(['opt-2']));
    expect(result.isCorrect).toBe(true);
    expect(result.isUnattempted).toBe(false);
    expect(result.marksAwarded).toBe(4);
  });

  it('should deduct negative marks for incorrect response', () => {
    const result = scoringEngine.evaluateResponse(singleChoiceQ, JSON.stringify(['opt-1']));
    expect(result.isCorrect).toBe(false);
    expect(result.marksAwarded).toBe(-1);
  });

  it('should award partial marks for subset of correct choices in multiple choice MCQ', () => {
    const result = scoringEngine.evaluateResponse(multiChoiceQ, JSON.stringify(['opt-a']));
    expect(result.isCorrect).toBe(true);
    expect(result.marksAwarded).toBe(2); // 1 out of 2 correct = 50% of 4 marks = 2
  });

  it('should deduct negative marks if any wrong option is selected in multiple choice MCQ', () => {
    const result = scoringEngine.evaluateResponse(multiChoiceQ, JSON.stringify(['opt-a', 'opt-c']));
    expect(result.isCorrect).toBe(false);
    expect(result.marksAwarded).toBe(-1);
  });
});
