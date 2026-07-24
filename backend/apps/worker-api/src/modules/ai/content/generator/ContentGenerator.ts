// src/modules/ai/content/generator/ContentGenerator.ts
import { inject, injectable } from 'tsyringe';
import { validateSync } from 'class-validator';
import { ContentRequest } from '../types/ContentRequest';
import { ContentResponse, GenerationMetadata } from '../types/ContentResponse';
import { ContentContextBuilder } from '../context/ContentContextBuilder';
import { BasicContentQualityChecker } from '../quality/BasicContentQualityChecker';
import { IContentFormatter } from '../formatter/IContentFormatter';
import { IContentPublisher } from '../publisher/IContentPublisher';
import { ILogger } from '../../../shared/logger/logger.service';
import { ConfigurationService } from '../../config/ConfigurationService';
import { PromptManager } from '../../prompt/PromptManager';

/**
 * Core orchestrator for enterprise content generation.
 * It follows the pipeline defined in the sprint brief:
 * Validation → Context → Prompt → LLM → Quality → Formatting → Publishing.
 */
@injectable()
export class ContentGenerator {
  constructor(
    @inject('Logger') private logger: ILogger,
    @inject('AIProviderGateway') private aiGateway: any, // existing AI gateway service
    @inject('PromptManager') private promptManager: PromptManager,
    private contextBuilder: ContentContextBuilder,
    private qualityChecker: BasicContentQualityChecker,
    private publisher: IContentPublisher,
    private formatters: Record<string, IContentFormatter>,
    private config: ConfigurationService,
  ) {}

  /**
   * Main entry point.
   */
  public async generate(request: ContentRequest): Promise<ContentResponse> {
    // 1️⃣ Validation
    const errors = validateSync(request);
    if (errors.length) {
      this.logger.error('Content request validation failed', { errors });
      throw new Error('Invalid content generation request');
    }

    // 2️⃣ Build generation context (search, metadata, etc.)
    const context = await this.contextBuilder.build(request);

    // 3️⃣ Prompt selection & variable interpolation
    const templateKey = `content/${request.type}`; // e.g., content/NOTES
    const rawTemplate = await this.promptManager.getTemplate(templateKey);
    const prompt = this.interpolate(rawTemplate, { ...request, ...context });

    // 4️⃣ LLM call (via existing AI gateway)
    const llmResult: string = await this.aiGateway.generate({ prompt, options: request.options });

    // 5️⃣ Quality validation
    const quality = this.qualityChecker.evaluate(llmResult);
    if (quality.score < this.config.getNumber('CONTENT_QUALITY_THRESHOLD', 0.7)) {
      this.logger.warn('Generated content did not meet quality threshold', { score: quality.score });
      // Depending on policy we could retry or return a warning – here we continue.
    }

    // 6️⃣ Formatting
    const fmt = request.options?.formatter ?? this.config.getString('CONTENT_DEFAULT_FORMATTER', 'markdown');
    const formatter = this.formatters[fmt];
    if (!formatter) {
      throw new Error(`Formatter not found for type ${fmt}`);
    }
    const formatted = formatter.format(llmResult);

    // 7️⃣ Assemble response metadata
    const metadata: GenerationMetadata = {
      provider: this.aiGateway.providerName ?? 'default',
      promptVersion: this.promptManager.getVersion(templateKey),
      qualityScore: quality.score,
      generatedAt: new Date().toISOString(),
    };

    const response: ContentResponse = {
      type: request.type,
      content: formatted,
      metadata,
    };

    // 8️⃣ Publishing (optional)
    const publishOption = request.options?.publish ?? 'none';
    if (publishOption !== 'none') {
      await this.publisher.publish(response, publishOption);
    }

    return response;
  }

  /** Simple variable interpolation – replaces {{key}} with value */
  private interpolate(template: string, variables: Record<string, any>): string {
    return template.replace(/{{\s*(\w+)\s*}}/g, (_, key) => {
      const value = variables[key];
      return value !== undefined ? String(value) : '';
    });
  }
}
