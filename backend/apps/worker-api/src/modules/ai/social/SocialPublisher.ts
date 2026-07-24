// src/modules/ai/social/SocialPublisher.ts
import { IContentPublisher } from '../content/publisher/IContentPublisher';
import { ContentResponse } from '../content/types/ContentResponse';
import type { LoggerService } from '../../../lib/logger/logger.service';

/**
 * SocialPublisher implements IContentPublisher.
 */
export class SocialPublisher implements IContentPublisher {
  constructor(
    private readonly logger: LoggerService,
    private readonly r2Storage?: any, // R2StorageService
  ) {}

  public async publish(response: ContentResponse, mode: string): Promise<void> {
    this.logger.info(`SocialPublisher: publishing social content. Mode: ${mode}`, {
      contentType: response.type,
      metadata: response.metadata,
    });

    if (mode === 'none') {
      this.logger.info('SocialPublisher: publishing skipped as mode is none');
      return;
    }

    this.logger.info(`[SOCIAL API CALL MOCK] Sending post content to platform API...`);
    this.logger.info(`Content: \n${response.content}`);

    if (this.r2Storage) {
      try {
        const fileKey = `social-posts/${response.type.toLowerCase()}-${Date.now()}.md`;
        const encoder = new TextEncoder();
        const data = encoder.encode(response.content);
        await this.r2Storage.putObject(fileKey, data, 'text/markdown');
        this.logger.info(`SocialPublisher: backed up social post to R2 storage: ${fileKey}`);
      } catch (error) {
        this.logger.error('SocialPublisher: failed to back up post to R2', { error });
      }
    }
  }
}
