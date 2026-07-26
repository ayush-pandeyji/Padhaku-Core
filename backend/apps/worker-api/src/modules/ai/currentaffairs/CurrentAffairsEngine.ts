// src/modules/ai/currentaffairs/CurrentAffairsEngine.ts
import { ICurrentAffairsEngine, CurrentAffairsDigestResult } from './ICurrentAffairsEngine';
import { CurrentAffairsRequestDto } from './CurrentAffairsRequest.dto';
import { ILanguageProcessor } from './ILanguageProcessor';
import { ContentGenerator } from '../content/generator/ContentGenerator';
import { QuizEngine } from '../quiz/QuizEngine';
import { SocialMediaEngine } from '../social/SocialMediaEngine';
import { ContentType } from '../content/types/ContentType';
import { SocialPlatform } from '../social/SocialPostRequest.dto';
import type { LoggerService } from '../../../lib/logger/logger.service';

/**
 * Current Affairs Automation Engine – Sprint 8
 *
 * Automates parsing news feeds, classifying stories, and generating localized learning materials:
 * 1. Fetch current affairs stories (mock/feed).
 * 2. Generate structured digest via ContentGenerator (Gemini).
 * 3. Translate if target language is not English.
 * 4. Optionally generate educational assessment quizzes.
 * 5. Optionally generate social media channel posts.
 */
export class CurrentAffairsEngine implements ICurrentAffairsEngine {
  constructor(
    private readonly logger: LoggerService,
    private readonly contentGenerator: ContentGenerator,
    private readonly languageProcessor: ILanguageProcessor,
    private readonly quizEngine: QuizEngine,
    private readonly socialMediaEngine: SocialMediaEngine,
  ) {}

  public async generateDigest(
    request: CurrentAffairsRequestDto,
  ): Promise<CurrentAffairsDigestResult> {
    this.logger.info('CurrentAffairsEngine: starting digest generation', {
      category: request.category,
    });

    // 1. Fetch stories (Simulate feed fetching)
    const feedStoriesContext = `Recent news stories for category ${request.category}. Story 1: Breakthrough discovery in clean energy storage. Story 2: Global trade agreements updated for technology imports.`;

    // 2. Generate Digest using AI
    const rawDigest = await this.contentGenerator.generate({
      type: ContentType.CURRENT_AFFAIRS,
      subject: request.category,
      userPreferences: {
        numStories: request.numStories,
        feedContext: feedStoriesContext,
      },
      options: { formatter: 'markdown', publish: 'none' },
    });

    // 3. Translate if required
    const targetLang = request.language ?? 'en';
    if (targetLang.toLowerCase() !== 'en') {
      rawDigest.content = await this.languageProcessor.translate(rawDigest.content, targetLang);
    }

    // 4. Optionally generate assessment quiz
    let quizId: string | undefined;
    if (request.generateQuiz) {
      try {
        const quizRes = await this.quizEngine.generateQuiz({
          subject: `Current Affairs - ${request.category}`,
          numQuestions: Math.min(request.numStories, 5),
          difficulty: 'medium',
          title: `Current Affairs Assessment - ${request.category}`,
          topics: [request.category],
        });
        quizId = quizRes.quiz.id;
      } catch (err) {
        this.logger.error('CurrentAffairsEngine: failed to generate assessment quiz', {
          error: err,
        });
      }
    }

    // 5. Optionally generate social media posts
    let socialPostContent: string | undefined;
    if (request.generateSocialPosts) {
      try {
        const socialPost = await this.socialMediaEngine.generatePost({
          platform: SocialPlatform.LINKEDIN,
          subject: `Current Affairs Digest: ${request.category}`,
          tone: undefined,
          campaignName: 'daily-digest',
          audienceType: 'general',
          includeCTA: true,
          includeHashtags: true,
          includeSEO: false,
          additionalInstructions: `Summarize this current affairs digest: ${rawDigest.content.substring(0, 500)}...`,
        });
        socialPostContent = socialPost.content;
      } catch (err) {
        this.logger.error('CurrentAffairsEngine: failed to generate social media post', {
          error: err,
        });
      }
    }

    // Emit analytics event
    this.logger.info('CurrentAffairsEngine analytics', {
      eventType: 'engine_current_affairs_generated',
      category: request.category,
      timestamp: new Date().toISOString(),
    });

    return {
      category: request.category,
      digest: rawDigest,
      quizId,
      socialPostContent,
      processedAt: new Date().toISOString(),
    };
  }
}
