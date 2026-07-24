// src/modules/ai/tests/SocialMediaEngine.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { SocialMediaEngine } from '../social/SocialMediaEngine';
import { SocialPlatform } from '../social/SocialPostRequest.dto';
import { LoggerService } from '../../../lib/logger/logger.service';

describe('SocialMediaEngine', () => {
  let mockLogger: any;
  let mockContentGenerator: any;
  let mockSocialPublisher: any;
  let socialMediaEngine: SocialMediaEngine;

  beforeEach(() => {
    mockLogger = {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    };

    mockContentGenerator = {
      generate: vi.fn().mockResolvedValue({ content: 'Mocked social post draft content' }),
    };

    mockSocialPublisher = {
      publish: vi.fn().mockResolvedValue(undefined),
    };

    socialMediaEngine = new SocialMediaEngine(
      mockLogger as unknown as LoggerService,
      mockContentGenerator,
      mockSocialPublisher,
    );
  });

  it('should generate social posts and trigger publisher backup', async () => {
    const request = {
      platform: SocialPlatform.LINKEDIN,
      subject: 'AI in Higher Education',
      campaignName: 'launch',
    };

    const result = await socialMediaEngine.generatePost(request);

    expect(result).toBeDefined();
    expect(result.content).toBe('Mocked social post draft content');
    expect(mockContentGenerator.generate).toHaveBeenCalled();
    expect(mockSocialPublisher.publish).toHaveBeenCalled();
  });
});
