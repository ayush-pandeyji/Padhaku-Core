// src/modules/ai/tests/CurrentAffairsEngine.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CurrentAffairsEngine } from '../currentaffairs/CurrentAffairsEngine';
import { LoggerService } from '../../../lib/logger/logger.service';

describe('CurrentAffairsEngine', () => {
  let mockLogger: any;
  let mockContentGenerator: any;
  let mockLanguageProcessor: any;
  let mockQuizEngine: any;
  let mockSocialMediaEngine: any;
  let currentAffairsEngine: CurrentAffairsEngine;

  beforeEach(() => {
    mockLogger = {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    };

    mockContentGenerator = {
      generate: vi
        .fn()
        .mockResolvedValue({ content: 'Mocked daily current affairs digest content' }),
    };

    mockLanguageProcessor = {
      translate: vi
        .fn()
        .mockImplementation(async (text, lang) => `[Translated to ${lang}] ${text}`),
    };

    mockQuizEngine = {
      generateQuiz: vi.fn().mockResolvedValue({ quiz: { id: 'quiz_from_digest' } }),
    };

    mockSocialMediaEngine = {
      generatePost: vi.fn().mockResolvedValue({ content: 'Mocked social media post for digest' }),
    };

    currentAffairsEngine = new CurrentAffairsEngine(
      mockLogger as unknown as LoggerService,
      mockContentGenerator,
      mockLanguageProcessor,
      mockQuizEngine,
      mockSocialMediaEngine,
    );
  });

  it('should compile current affairs stories and generate digests, quizzes, and social posts', async () => {
    const request = {
      category: 'Science & Technology',
      numStories: 3,
      language: 'hi', // Hindi translation requested
      generateQuiz: true,
      generateSocialPosts: true,
    };

    const report = await currentAffairsEngine.generateDigest(request);

    expect(report).toBeDefined();
    expect(report.category).toBe('Science & Technology');
    expect(report.digest.content).toContain('[Translated to hi]');
    expect(report.quizId).toBe('quiz_from_digest');
    expect(report.socialPostContent).toContain('Mocked social media post');
    expect(mockContentGenerator.generate).toHaveBeenCalled();
    expect(mockLanguageProcessor.translate).toHaveBeenCalled();
    expect(mockQuizEngine.generateQuiz).toHaveBeenCalled();
    expect(mockSocialMediaEngine.generatePost).toHaveBeenCalled();
  });
});
