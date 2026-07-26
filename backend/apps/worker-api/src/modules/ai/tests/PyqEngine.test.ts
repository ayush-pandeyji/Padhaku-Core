// src/modules/ai/tests/PyqEngine.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PyqEngine } from '../pyq/PyqEngine';
import { LoggerService } from '../../../lib/logger/logger.service';

describe('PyqEngine', () => {
  let mockLogger: any;
  let mockPyqRepository: any;
  let mockContentGenerator: any;
  let mockNotesEngine: any;
  let pyqEngine: PyqEngine;

  beforeEach(() => {
    mockLogger = {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    };

    mockPyqRepository = {
      findByQuery: vi
        .fn()
        .mockResolvedValue([
          {
            id: '1',
            subject: 'OS',
            year: 2024,
            difficulty: 'medium',
            question: 'What is a semaphore?',
            marks: 4,
            frequency: 1,
          },
        ]),
      getTopFrequent: vi.fn().mockResolvedValue([]),
      findById: vi
        .fn()
        .mockResolvedValue({ id: '1', subject: 'OS', question: 'What is a semaphore?', marks: 4 }),
      updateModelAnswer: vi.fn().mockResolvedValue(undefined),
    };

    mockContentGenerator = {
      generate: vi.fn().mockResolvedValue({ content: 'AI generated model answer' }),
    };

    mockNotesEngine = {
      generate: vi.fn().mockResolvedValue({ metadata: { generatedAt: '2026-07-25T00:00:00Z' } }),
    };

    pyqEngine = new PyqEngine(
      mockLogger as unknown as LoggerService,
      mockPyqRepository,
      mockContentGenerator,
      mockNotesEngine,
    );
  });

  it('should analyze PYQs and compile reports', async () => {
    const query = {
      subject: 'OS',
      includeModelAnswer: true,
      generateNotes: true,
    };

    const report = await pyqEngine.analyse(query);

    expect(report).toBeDefined();
    expect(report.totalFound).toBe(1);
    expect(mockPyqRepository.findByQuery).toHaveBeenCalled();
    expect(mockNotesEngine.generate).toHaveBeenCalled();
  });
});
