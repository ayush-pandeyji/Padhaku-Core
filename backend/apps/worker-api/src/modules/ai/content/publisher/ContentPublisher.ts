// src/modules/ai/content/publisher/ContentPublisher.ts
import type { IContentPublisher } from './IContentPublisher';
import type { ContentResponse } from '../types/ContentResponse';
import type { LoggerService } from '../../../../lib/logger/logger.service';

/**
 * ContentPublisher handles publishing generated contents to multiple destinations.
 */
export class ContentPublisher implements IContentPublisher {
  constructor(
    private readonly logger: LoggerService,
    private readonly kv?: KVNamespace,
    private readonly r2Storage?: any, // R2StorageService
  ) {}

  public async publish(response: ContentResponse, mode: string): Promise<void> {
    this.logger.info(`ContentPublisher: publishing content. Mode: ${mode}, Type: ${response.type}`);

    if (mode === 'none') {
      return;
    }

    // 1. Save in KV if bound
    if (this.kv) {
      try {
        const key = `content:${response.type.toLowerCase()}:${Date.now()}`;
        await this.kv.put(key, JSON.stringify(response), { expirationTtl: 86400 * 7 }); // 7 days retention
        this.logger.info(`ContentPublisher: stored content in KV under key: ${key}`);
      } catch (err) {
        this.logger.error('ContentPublisher: failed to write to KV', { error: err });
      }
    }

    // 2. Save in R2 if bound
    if (this.r2Storage) {
      try {
        const key = `generated-content/${response.type.toLowerCase()}/${Date.now()}.md`;
        const encoder = new TextEncoder();
        const data = encoder.encode(response.content);
        await this.r2Storage.putObject(key, data, 'text/markdown');
        this.logger.info(`ContentPublisher: stored content in R2 under key: ${key}`);
      } catch (err) {
        this.logger.error('ContentPublisher: failed to write to R2', { error: err });
      }
    }

    // 3. Mock publishing to CMS
    if (mode === 'publish' || mode === 'draft') {
      this.logger.info(
        `[CMS MOCK PUBLISH] Successfully published ${response.type} content to CMS as ${mode}.`,
      );
    }
  }
}
