// src/modules/ai/tests/QuizEngine.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { QuizEngine } from '../quiz/QuizEngine';
import { LoggerService } from '../../../lib/logger/logger.service';

describe('QuizEngine', () => {
  let mockLogger: any;
  let mockQuizRepository: any;
  let mockQuestionRepository: any;
  let mockContentGenerator: any;
  let quizEngine: QuizEngine;

  beforeEach(() => {
    mockLogger = {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    };

    mockQuizRepository = {
      createQuiz: vi.fn().mockResolvedValue({ id: 'quiz_123', title: 'AI Quiz' }),
    };

    mockQuestionRepository = {
      createQuestion: vi.fn().mockResolvedValue({ id: 'question_123' }),
    };

    mockContentGenerator = {
      generate: vi.fn().mockResolvedValue({
        content: JSON.stringify([
          {
            questionBody: 'Is CPU scheduling required?',
            questionType: 'single_choice',
            difficulty: 'medium',
            marks: 4,
            negativeMarks: 1,
            solutionExplanation: 'Yes, for multitasking.',
            options: [
              { optionText: 'Yes', isCorrect: true },
              { optionText: 'No', isCorrect: false },
            ],
          },
        ]),
      }),
    };

    quizEngine = new QuizEngine(
      mockLogger as unknown as LoggerService,
      mockQuizRepository,
      mockQuestionRepository,
      mockContentGenerator,
    );
  });

  it('should generate a quiz and populate questions via AI', async () => {
    const request = {
      subject: 'OS',
      numQuestions: 1,
      difficulty: 'medium' as const,
    };

    const result = await quizEngine.generateQuiz(request);

    expect(result).toBeDefined();
    expect(result.quiz.id).toBe('quiz_123');
    expect(result.questions.length).toBe(1);
    expect(mockQuizRepository.createQuiz).toHaveBeenCalled();
    expect(mockQuestionRepository.createQuestion).toHaveBeenCalled();
  });
});
