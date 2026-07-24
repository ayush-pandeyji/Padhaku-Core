// src/modules/ai/social/SocialPostRequest.dto.ts
export enum SocialPlatform {
  LINKEDIN = 'linkedin',
  TWITTER = 'twitter',
  INSTAGRAM = 'instagram',
  TELEGRAM = 'telegram',
  WHATSAPP = 'whatsapp',
  FACEBOOK = 'facebook',
}

export enum SocialTone {
  PROFESSIONAL = 'professional',
  EDUCATIONAL = 'educational',
  CASUAL = 'casual',
  EXCITED = 'excited',
  INSPIRATIONAL = 'inspirational',
}

/**
 * DTO for requesting social media content generation.
 */
export class SocialPostRequestDto {
  platform!: SocialPlatform;
  subject!: string;
  campaignName?: string;
  audienceType?: string;
  tone?: SocialTone;
  includeHashtags?: boolean;
  includeCTA?: boolean;
  includeSEO?: boolean;
  additionalInstructions?: string;
}
