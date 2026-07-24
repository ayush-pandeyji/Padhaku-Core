// src/modules/ai/pdf/IPdfEngine.ts
import type { PdfProcessRequestDto } from './PdfProcessRequest.dto';

export interface PdfProcessResult {
  fileId: string;
  extractedText: string;
  formulas: string[];
  notesGenerated?: boolean;
  notesContent?: string;
  quizGenerated?: boolean;
  quizId?: string;
  processedAt: string;
}

export interface IPdfEngine {
  processPdf(request: PdfProcessRequestDto): Promise<PdfProcessResult>;
}
