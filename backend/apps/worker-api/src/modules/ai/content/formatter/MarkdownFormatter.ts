// src/modules/ai/content/formatter/MarkdownFormatter.ts
// src/modules/ai/content/formatter/MarkdownFormatter.ts
import type { IContentFormatter } from './IContentFormatter';
import type { ContentRequest } from '../types/ContentRequest';
import { injectable } from 'tsyringe';

/**
 * Simple formatter that treats the raw LLM output as Markdown and returns it unchanged.
 */
@injectable()
export class MarkdownFormatter implements IContentFormatter {
  async format(rawOutput: string): Promise<string> {
    // In a real implementation you might inject templates or post‑process the markdown.
    return rawOutput;
  }
}

import type { ContentRequest } from '../types/ContentRequest';
import type { ContentResponse } from '../types/ContentResponse';
import type { GenerationMetadata } from '../types/ContentResponse';
import { injectable } from 'tsyringe';

/**
 * Simple formatter that treats the raw LLM output as Markdown.
 * It wraps the raw string in a ContentResponse object with minimal metadata.
 */
@injectable()
export class MarkdownFormatter implements IContentFormatter {
  async format(request: ContentRequest, rawOutput: string): Promise<ContentResponse> {
    const metadata: GenerationMetadata = {
      provider: 'gemini',
      promptVersion: 'v1',
      qualityScore: 0,
      generatedAt: new Date().toISOString(),
    };
    return {
      type: request.contentType,
      content: rawOutput,
      metadata,
    };
  }
}
