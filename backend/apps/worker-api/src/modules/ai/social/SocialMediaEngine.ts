// src/modules/ai/social/SocialMediaEngine.ts
import { ISocialMediaEngine } from './ISocialMediaEngine';
import { SocialPostRequestDto, SocialPlatform } from './SocialPostRequest.dto';
import { ContentGenerator } from '../content/generator/ContentGenerator';
import { ContentType } from '../content/types/ContentType';
import { SocialPublisher } from './SocialPublisher';
import type { ContentResponse } from '../content/types/ContentResponse';
import type { LoggerService } from '../../../lib/logger/logger.service';

/**
 * Social Media & Creative Studio Engine – Sprint 6
 */
export class SocialMediaEngine implements ISocialMediaEngine {
  constructor(
    private readonly logger: LoggerService,
    private readonly contentGenerator: ContentGenerator,
    private readonly socialPublisher: SocialPublisher,
  ) {}

  public async generatePost(request: SocialPostRequestDto): Promise<ContentResponse> {
    this.logger.info('SocialMediaEngine: generating post', {
      platform: request.platform,
      subject: request.subject,
    });

    let contentType: ContentType;
    switch (request.platform) {
      case SocialPlatform.LINKEDIN:
        contentType = ContentType.LINKEDIN_POST;
        break;
      case SocialPlatform.TWITTER:
        contentType = ContentType.TELEGRAM_MESSAGE;
        break;
      case SocialPlatform.INSTAGRAM:
        contentType = ContentType.INSTAGRAM_CAPTION;
        break;
      case SocialPlatform.TELEGRAM:
        contentType = ContentType.TELEGRAM_MESSAGE;
        break;
      case SocialPlatform.WHATSAPP:
        contentType = ContentType.WHATSAPP_MESSAGE;
        break;
      default:
        contentType = ContentType.BLOG;
        break;
    }

    const preferences: Record<string, any> = {
      campaignName: request.campaignName ?? 'general-awareness',
      audience: request.audienceType ?? 'students & educators',
      tone: request.tone ?? 'educational',
      includeHashtags: request.includeHashtags !== false,
      includeCTA: request.includeCTA !== false,
      includeSEO: request.includeSEO !== false,
      additionalInstructions: request.additionalInstructions ?? '',
    };

    const response = await this.contentGenerator.generate({
      type: contentType,
      subject: request.subject,
      userPreferences: preferences,
      options: {
        formatter: 'markdown',
        publish: 'none',
      },
    });

    await this.socialPublisher.publish(response, 'publish');

    this.logger.info('SocialMediaEngine analytics', {
      eventType: 'engine_social_post_generated',
      platform: request.platform,
      subject: request.subject,
      timestamp: new Date().toISOString(),
    });

    return response;
  }
}
