// src/modules/ai/pdf/IFormulaExtractor.ts
import type { LoggerService } from '../../../lib/logger/logger.service';

export interface IFormulaExtractor {
  extractFormulas(text: string): Promise<string[]>;
}

export class StubFormulaExtractor implements IFormulaExtractor {
  constructor(private readonly logger: LoggerService) {}

  public async extractFormulas(text: string): Promise<string[]> {
    this.logger.warn(
      'StubFormulaExtractor: Formula extraction not implemented. Returning empty list.',
    );
    return [];
  }
}
