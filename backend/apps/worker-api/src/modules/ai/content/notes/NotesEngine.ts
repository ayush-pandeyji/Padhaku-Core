// src/modules/ai/content/notes/NotesEngine.ts
import { NoteRequest } from '../types/NoteRequest.dto';
import { ContentResponse, GenerationMetadata } from '../types/ContentResponse';
import { ContentContextBuilder } from '../context/ContentContextBuilder';
import { BasicContentQualityChecker } from '../quality/BasicContentQualityChecker';
import { IContentFormatter } from '../formatter/IContentFormatter';
import { IContentPublisher } from '../publisher/IContentPublisher';
import { LoggerService } from '../../../../lib/logger/logger.service';
import { ConfigurationService } from '../../../search/config/ConfigurationService';
import { PromptManager } from '../../prompt/PromptManager';
import { IHermesService } from '../../services/IHermesService';
import { INotesEngine } from './INotesEngine';

/**
 * NotesEngine implements the end‑to‑end pipeline for generating notes.
 * It follows the sprint‑3 pipeline: Validation → Context → Prompt → LLM → Quality → Formatting → Publishing.
 */
export class NotesEngine implements INotesEngine {
  constructor(
    private readonly logger: LoggerService,
    private readonly geminiService: IHermesService,
    private readonly promptManager: PromptManager,
    private readonly contextBuilder: ContentContextBuilder,
    private readonly qualityChecker: BasicContentQualityChecker,
    private readonly publisher: IContentPublisher,
    private readonly formatters: Record<string, IContentFormatter>,
    private readonly config: ConfigurationService,
  ) {}

  /** Generate notes based on a NoteRequest. */
  public async generate(request: NoteRequest): Promise<ContentResponse> {
    this.logger.info('NotesEngine: Starting generation', {
      subject: request.subject,
      noteType: request.noteType,
    });

    // 1️⃣ Build context (search, metadata, etc.)
    const context = await this.contextBuilder.build(request);

    // 2️⃣ Prompt selection & interpolation
    const templateKey = `notes/${request.noteType}`; // e.g., notes/chapter
    const rawTemplate = await this.promptManager.getTemplate(templateKey);
    const prompt = this.interpolate(rawTemplate, { ...request, ...context });

    // 3️⃣ LLM call via Gemini service
    const llmResult = await this.geminiService.generate(prompt);

    // 4️⃣ Quality evaluation
    const quality = await this.qualityChecker.evaluate(llmResult);
    const threshold = (this.config.get('CONTENT_QUALITY_THRESHOLD' as any) as number) ?? 0.7;
    if (quality.score < threshold) {
      this.logger.warn('Notes generation quality below threshold', { score: quality.score });
    }

    // 5️⃣ Formatting
    const defaultFmt =
      (this.config.get('CONTENT_DEFAULT_FORMATTER' as any) as string) ?? 'markdown';
    const fmt = request.options?.formatter ?? defaultFmt;
    const formatter = this.formatters[fmt];
    if (!formatter) {
      throw new Error(`Formatter not found for type ${fmt}`);
    }
    const formatted = await formatter.format(llmResult);

    // 6️⃣ Assemble metadata & response
    const metadata: GenerationMetadata = {
      provider: 'gemini',
      promptVersion: this.promptManager.getVersion(templateKey),
      qualityScore: quality.score,
      generatedAt: new Date().toISOString(),
    };
    const response: ContentResponse = {
      type: request.type,
      content: formatted,
      metadata,
    };

    // 7️⃣ Publishing (optional)
    const publishOption = request.options?.publish ?? 'none';
    if (publishOption !== 'none') {
      await this.publisher.publish(response, publishOption);
    }

    // 8️⃣ Emit analytics (fire-and-forget)
    this.logger.info('NotesEngine analytics', {
      eventType: 'engine_notes_generated',
      subject: request.subject,
      noteType: request.noteType,
      timestamp: new Date().toISOString(),
    });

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
