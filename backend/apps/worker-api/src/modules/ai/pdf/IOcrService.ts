// src/modules/ai/pdf/IOcrService.ts
import type { LoggerService } from '../../../lib/logger/logger.service';

export interface IOcrService {
  extractText(pdfData: ArrayBuffer): Promise<string>;
}

export class StubOcrService implements IOcrService {
  constructor(private readonly logger: LoggerService) {}

  public async extractText(pdfData: ArrayBuffer): Promise<string> {
    this.logger.warn('StubOcrService: OCR is not implemented. Returning fallback text.');
    return 'Fallback OCR text extract: This is a placeholder for scanned PDF document text analysis.';
  }
}
