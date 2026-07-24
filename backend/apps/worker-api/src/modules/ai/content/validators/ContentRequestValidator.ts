// src/modules/ai/content/validators/ContentRequestValidator.ts
import type { ContentRequest } from '../types/ContentRequest';
import type { LoggerService } from '../../../../lib/logger/logger.service';
import { noteRequestSchema } from '../../validators/ai.validators';

/**
 * Request validator for content generation.
 */
export class ContentRequestValidator {
  constructor(private readonly logger: LoggerService) {}

  validate(request: ContentRequest): void {
    const parsed = noteRequestSchema.safeParse(request);
    if (!parsed.success) {
      this.logger.error('Content request validation failed', { errors: parsed.error.issues });
      throw new Error('Invalid content generation request: ' + parsed.error.message);
    }
  }
}
