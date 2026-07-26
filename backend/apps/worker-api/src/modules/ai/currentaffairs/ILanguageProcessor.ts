// src/modules/ai/currentaffairs/ILanguageProcessor.ts
import type { LoggerService } from '../../../lib/logger/logger.service';

export interface ILanguageProcessor {
  translate(text: string, targetLanguage: string): Promise<string>;
}

export class StubLanguageProcessor implements ILanguageProcessor {
  constructor(private readonly logger: LoggerService) {}

  public async translate(text: string, targetLanguage: string): Promise<string> {
    this.logger.warn(
      `StubLanguageProcessor: Translation to ${targetLanguage} not implemented. Returning original text.`,
    );
    return text;
  }
}
