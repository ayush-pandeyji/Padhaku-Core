// src/modules/ai/content/formatter/MarkdownFormatter.ts
import type { IContentFormatter } from './IContentFormatter';

/**
 * Simple formatter that treats the raw LLM output as Markdown.
 */
export class MarkdownFormatter implements IContentFormatter {
  async format(rawOutput: string): Promise<string> {
    return rawOutput;
  }
}

export class HtmlFormatter implements IContentFormatter {
  async format(rawOutput: string): Promise<string> {
    // Simple mock formatting
    return `<div>${rawOutput.replace(/\n/g, '<br/>')}</div>`;
  }
}

export class JsonFormatter implements IContentFormatter {
  async format(rawOutput: string): Promise<string> {
    try {
      JSON.parse(rawOutput);
      return rawOutput;
    } catch {
      return JSON.stringify({ content: rawOutput });
    }
  }
}

export class PlainFormatter implements IContentFormatter {
  async format(rawOutput: string): Promise<string> {
    return rawOutput.replace(/[#*_`~]/g, '');
  }
}
