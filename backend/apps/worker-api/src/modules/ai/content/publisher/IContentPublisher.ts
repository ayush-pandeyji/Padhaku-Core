// src/modules/ai/content/publisher/IContentPublisher.ts
import type { ContentResponse } from '../types/ContentResponse';

/**
 * Publisher interface for persisting or distributing generated content.
 * Implementations may store the content in CMS, R2, KV, queues, etc.
 */
export interface IContentPublisher {
  /**
   * Publish the content according to the provided mode.
   * @param response - The generated content response.
   * @param mode - Publishing mode, e.g., 'draft', 'publish', 'none'.
   */
  publish(response: ContentResponse, mode: string): Promise<void>;
}
