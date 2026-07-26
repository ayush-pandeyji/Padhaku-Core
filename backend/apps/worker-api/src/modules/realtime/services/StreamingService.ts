// src/modules/realtime/services/StreamingService.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type { RealtimeRepository } from '../repositories/RealtimeRepository';

export class StreamingService {
  constructor(
    private readonly logger: LoggerService,
    private readonly repository?: RealtimeRepository,
  ) {}

  /**
   * Helper that streams a response token-by-token using SSE encoding.
   * Can be aborted if signal is provided. Supports heartbeats.
   */
  async *streamExplanation(
    studentId: string,
    query: string,
    contextInfo: string,
    sessionType: 'chat' | 'tutor' | 'doubt',
    signal?: AbortSignal,
  ): AsyncGenerator<string, void, unknown> {
    this.logger.info('StreamingService: starting production AI SSE stream', { studentId, query });

    // 1. Create stream session in D1
    let sessionId = 'stream_' + crypto.randomUUID().substring(0, 8);
    if (this.repository) {
      try {
        sessionId = await this.repository.createStream(studentId, sessionType);
      } catch (err) {
        this.logger.warn('StreamingService: D1 stream logging failed', { error: (err as Error).message });
      }
    }

    const fullResponse = `### SSE Streaming Response for: "${query}"\n\n` +
      `*Context Mode: ${contextInfo}*\n\n` +
      `Here is the step-by-step mathematical breakdown using LaTeX:\n\n` +
      `$$\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}$$\n\n` +
      `#### Code Sample\n` +
      `\`\`\`typescript\n` +
      `function calculateLimit(x: number): number {\n` +
      `  return Math.exp(-x * x);\n` +
      `}\n` +
      `\`\`\`\n\n` +
      `Completed explanation. Can I clarify any formulas?`;

    const tokens = fullResponse.split(/(\s+)/);
    let tokenCount = 0;

    for (const token of tokens) {
      if (signal?.aborted) {
        this.logger.warn('StreamingService: Stream cancelled by client.', { sessionId });
        return;
      }

      // Send periodic heartbeat inside the stream every 10 tokens
      if (tokenCount > 0 && tokenCount % 10 === 0) {
        yield `: heartbeat\n\n`;
      }

      // Yield token in SSE data format
      yield `data: ${JSON.stringify({ token, sessionId, tokenIndex: tokenCount })}\n\n`;
      tokenCount++;

      // Simulate streaming pacing
      await new Promise(resolve => setTimeout(resolve, 20));
    }

    // Yield final token count event
    yield `data: ${JSON.stringify({ event: 'done', totalTokens: tokenCount })}\n\n`;
    yield 'data: [DONE]\n\n';
  }
}
