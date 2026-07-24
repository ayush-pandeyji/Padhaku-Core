// src/modules/ai/social/ISocialMediaEngine.ts
import type { SocialPostRequestDto } from './SocialPostRequest.dto';
import type { ContentResponse } from '../content/types/ContentResponse';

/**
 * Interface for the Social Media & Creative Studio Engine.
 */
export interface ISocialMediaEngine {
  /**
   * Generate content for a social media platform based on subject and options.
   */
  generatePost(request: SocialPostRequestDto): Promise<ContentResponse>;
}
