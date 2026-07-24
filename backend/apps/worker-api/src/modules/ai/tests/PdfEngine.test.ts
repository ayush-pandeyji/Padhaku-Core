// src/modules/ai/tests/PdfEngine.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PdfEngine } from '../pdf/PdfEngine';
import { LoggerService } from '../../../lib/logger/logger.service';

describe('PdfEngine', () => {
  let mockLogger: any;
  let mockR2Storage: any;
  let mockOcrService: any;
  let mockFormulaExtractor: any;
  let mockNotesEngine: any;
  let mockQuizEngine: any;
  let pdfEngine: PdfEngine;

  beforeEach(() => {
    mockLogger = {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    };

    mockR2Storage = {
      getObject: vi.fn().mockResolvedValue({
        arrayBuffer: async () => new ArrayBuffer(8),
      }),
    };

    mockOcrService = {
      extractText: vi.fn().mockResolvedValue('Mocked OCR extracted text'),
    };

    mockFormulaExtractor = {
      extractFormulas: vi.fn().mockResolvedValue(['E = mc^2']),
    };

    mockNotesEngine = {
      generate: vi.fn().mockResolvedValue({ content: 'Mocked notes from PDF' }),
    };

    mockQuizEngine = {
      generateQuiz: vi.fn().mockResolvedValue({ quiz: { id: 'quiz_from_pdf' } }),
    };

    pdfEngine = new PdfEngine(
      mockLogger as unknown as LoggerService,
      mockR2Storage,
      mockOcrService,
      mockFormulaExtractor,
      mockNotesEngine,
      mockQuizEngine,
    );
  });

  it('should process PDF, extract text and formulas, and trigger notes/quiz generation', async () => {
    const request = {
      fileId: 'pdf_file_uuid',
      subject: 'Physics',
      extractFormulas: true,
      ocrMode: true,
      generateNotes: true,
      generateQuiz: true,
    };

    const report = await pdfEngine.processPdf(request);

    expect(report).toBeDefined();
    expect(report.extractedText).toBe('Mocked OCR extracted text');
    expect(report.formulas).toContain('E = mc^2');
    expect(report.notesGenerated).toBe(true);
    expect(report.quizGenerated).toBe(true);
    expect(mockOcrService.extractText).toHaveBeenCalled();
    expect(mockFormulaExtractor.extractFormulas).toHaveBeenCalled();
    expect(mockNotesEngine.generate).toHaveBeenCalled();
    expect(mockQuizEngine.generateQuiz).toHaveBeenCalled();
  });
});
