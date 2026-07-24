// src/modules/ai/pdf/PdfProcessRequest.dto.ts
export class PdfProcessRequestDto {
  fileId!: string;
  subject!: string;
  extractFormulas?: boolean;
  ocrMode?: boolean;
  generateNotes?: boolean;
  generateQuiz?: boolean;
}
