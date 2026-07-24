// src/modules/ai/tests/NotesEngine.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NotesEngine } from '../content/notes/NotesEngine';
import { NoteType } from '../content/types/NoteType.enum';
import { ContentType } from '../content/types/ContentType';
import { LoggerService } from '../../../lib/logger/logger.service';

describe('NotesEngine', () => {
  let mockLogger: any;
  let mockGeminiService: any;
  let mockPromptManager: any;
  let mockContextBuilder: any;
  let mockQualityChecker: any;
  let mockPublisher: any;
  let mockConfigurationService: any;
  let formatters: Record<string, any>;
  let notesEngine: NotesEngine;

  beforeEach(() => {
    mockLogger = {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    };

    mockGeminiService = {
      generate: vi.fn().mockResolvedValue('Mocked AI notes response content'),
    };

    mockPromptManager = {
      getTemplate: vi.fn().mockResolvedValue('Template for {{subject}} with type {{noteType}}'),
      getVersion: vi.fn().mockReturnValue('1.0.0'),
    };

    mockContextBuilder = {
      build: vi.fn().mockResolvedValue({ contextSummary: 'Mocked context summaries' }),
    };

    mockQualityChecker = {
      evaluate: vi.fn().mockResolvedValue({ score: 0.85 }),
    };

    mockPublisher = {
      publish: vi.fn().mockResolvedValue(undefined),
    };

    mockConfigurationService = {
      get: vi.fn().mockImplementation((key) => {
        if (key === 'CONTENT_QUALITY_THRESHOLD') return 0.7;
        if (key === 'CONTENT_DEFAULT_FORMATTER') return 'markdown';
        return undefined;
      }),
    };

    formatters = {
      markdown: {
        format: vi.fn().mockImplementation(async (text) => `Formatted: ${text}`),
      },
    };

    notesEngine = new NotesEngine(
      mockLogger as unknown as LoggerService,
      mockGeminiService,
      mockPromptManager,
      mockContextBuilder,
      mockQualityChecker,
      mockPublisher,
      formatters,
      mockConfigurationService,
    );
  });

  it('should successfully generate and format notes', async () => {
    const request = {
      type: ContentType.NOTES,
      subject: 'Data Structures',
      semester: '3',
      branch: 'CSE',
      noteType: NoteType.Chapter,
      options: {
        formatter: 'markdown' as const,
        publish: 'none' as const,
      },
    };

    const response = await notesEngine.generate(request);

    expect(response).toBeDefined();
    expect(response.type).toBe(ContentType.NOTES);
    expect(response.content).toContain('Mocked AI notes response content');
    expect(mockGeminiService.generate).toHaveBeenCalled();
    expect(mockQualityChecker.evaluate).toHaveBeenCalled();
    expect(formatters.markdown.format).toHaveBeenCalled();
  });
});
