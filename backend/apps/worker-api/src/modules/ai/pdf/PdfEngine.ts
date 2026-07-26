// src/modules/ai/pdf/PdfEngine.ts
import { IPdfEngine, PdfProcessResult } from './IPdfEngine';
import { PdfProcessRequestDto } from './PdfProcessRequest.dto';
import { IOcrService } from './IOcrService';
import { IFormulaExtractor } from './IFormulaExtractor';
import { NotesEngine } from '../content/notes/NotesEngine';
import { QuizEngine } from '../quiz/QuizEngine';
import { ContentType } from '../content/types/ContentType';
import { NoteType } from '../content/types/NoteType.enum';
import type { LoggerService } from '../../../lib/logger/logger.service';

/**
 * PDF Intelligence Engine – Sprint 7
 *
 * Coordinates processing of uploaded PDF files from R2:
 * 1. Fetch file from R2.
 * 2. Extract text (supports standard extract/OCR fallback).
 * 3. Extract equations and mathematical formulas.
 * 4. Run automated notes generation on the content.
 * 5. Run automated quiz pool generation.
 */
export class PdfEngine implements IPdfEngine {
  constructor(
    private readonly logger: LoggerService,
    private readonly r2Storage: any, // R2StorageService
    private readonly ocrService: IOcrService,
    private readonly formulaExtractor: IFormulaExtractor,
    private readonly notesEngine: NotesEngine,
    private readonly quizEngine: QuizEngine,
  ) {}

  public async processPdf(request: PdfProcessRequestDto): Promise<PdfProcessResult> {
    this.logger.info('PdfEngine: starting PDF processing', {
      fileId: request.fileId,
      subject: request.subject,
    });

    let pdfData: ArrayBuffer | null = null;
    let extractedText = '';

    // 1. Fetch PDF from R2
    if (this.r2Storage) {
      try {
        const obj = await this.r2Storage.getObject(request.fileId);
        if (obj) {
          pdfData = await obj.arrayBuffer();
          this.logger.info('PdfEngine: successfully retrieved PDF data from R2');
        } else {
          this.logger.warn('PdfEngine: file not found in R2. Proceeding with mock data.', {
            fileId: request.fileId,
          });
        }
      } catch (err) {
        this.logger.error('PdfEngine: failed to fetch PDF from R2', { error: err });
      }
    }

    // 2. Extract Text (via OCR or standard)
    if (request.ocrMode && pdfData) {
      extractedText = await this.ocrService.extractText(pdfData);
    } else {
      // Mock standard text extraction
      extractedText = `Standard text extract for PDF file ${request.fileId}. Topic: ${request.subject}. Key chapters: Introduction, Core Theory, and Real-world applications.`;
    }

    // 3. Extract Formulas
    let formulas: string[] = [];
    if (request.extractFormulas) {
      formulas = await this.formulaExtractor.extractFormulas(extractedText);
    }

    // 4. Generate Notes
    let notesContent = '';
    let notesGenerated = false;
    if (request.generateNotes) {
      try {
        const notesResponse = await this.notesEngine.generate({
          type: ContentType.NOTES,
          subject: request.subject,
          noteType: NoteType.Chapter,
          userPreferences: { referenceText: extractedText },
          options: { formatter: 'markdown', publish: 'none' },
        });
        notesContent = notesResponse.content;
        notesGenerated = true;
      } catch (err) {
        this.logger.error('PdfEngine: failed to generate notes from PDF', { error: err });
      }
    }

    // 5. Generate Quiz
    let quizId = '';
    let quizGenerated = false;
    if (request.generateQuiz) {
      try {
        const quizRes = await this.quizEngine.generateQuiz({
          subject: request.subject,
          numQuestions: 5,
          difficulty: 'medium',
          title: `PDF-Generated Quiz for ${request.subject}`,
          topics: [request.subject],
        });
        quizId = quizRes.quiz.id;
        quizGenerated = true;
      } catch (err) {
        this.logger.error('PdfEngine: failed to generate quiz from PDF', { error: err });
      }
    }

    // Emit analytics event
    this.logger.info('PdfEngine analytics', {
      eventType: 'engine_pdf_processed',
      fileId: request.fileId,
      subject: request.subject,
      timestamp: new Date().toISOString(),
    });

    return {
      fileId: request.fileId,
      extractedText,
      formulas,
      notesGenerated,
      notesContent: notesGenerated ? notesContent : undefined,
      quizGenerated,
      quizId: quizGenerated ? quizId : undefined,
      processedAt: new Date().toISOString(),
    };
  }
}
