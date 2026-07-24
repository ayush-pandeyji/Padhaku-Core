// src/modules/ai/content/validators/ContentRequestValidator.ts
import { validateSync } from 'class-validator';
import type { ContentRequest } from '../types/ContentRequest';
import type { ILogger } from '../../../shared/logger/logger.service';
import { injectable, inject } from 'tsyringe';

/**
 * Additional request validator for content generation.
 * Performs class‑validator based validation and throws on errors.
 */
@injectable()
export class ContentRequestValidator {
  constructor(@inject('Logger') private logger: ILogger) {}

  validate(request: ContentRequest): void {
    const errors = validateSync(request);
    if (errors.length) {
      this.logger.error('Content request validation failed', { errors });
      throw new Error('Invalid content generation request');
    }
  }
}
