// src/modules/realtime/services/StreamingService.ts

import type { LoggerService } from '../../../lib/logger/logger.service';

export class StreamingService {
  constructor(private readonly logger: LoggerService) {}

  /**
   * Helper that streams a hardcoded markdown/LaTeX response token-by-token using SSE encoding.
   * Can be aborted if signal is provided.
   */
  async *streamExplanation(
    query: string,
    contextInfo: string,
    signal?: AbortSignal,
  ): AsyncGenerator<string, void, unknown> {
    this.logger.info('StreamingService: starting AI SSE stream', { query });

    const fullResponse = `### Streaming Response for: "${query}"\n\n` +
      `*Context: ${contextInfo}*\n\n` +
      `Here is the step-by-step mathematical breakdown using LaTeX:\n\n` +
      `$$\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}$$\n\n` +
      `#### Code Sample\n` +
      `\`\`\`typescript\n` +
      `function calculateLimit(x: number): number {\n` +
      `  return Math.exp(-x * x);\n` +
      `}\n` +
      `\`\`\`\n\n` +
      `Completed explanation. Can I clarify any formulas?`;

    // Split response into small tokens/words
    const tokens = fullResponse.split(/(\s+)/);

    for (const token of tokens) {
      if (signal?.aborted) {
        this.logger.warn('StreamingService: Stream aborted by client.');
        return;
      }
      
      // Yield token in SSE data format
      yield `data: ${JSON.stringify({ token })}\n\n`;
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 30));
    }

    yield 'data: [DONE]\n\n';
  }
}
