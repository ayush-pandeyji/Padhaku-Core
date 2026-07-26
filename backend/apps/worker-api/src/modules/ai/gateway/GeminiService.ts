// src/modules/ai/gateway/GeminiService.ts
import { LoggerService } from '../../../lib/logger/logger.service';

import { IHermesService } from '../services/IHermesService';

/**
 * GeminiService provides direct communication with Google's Gemini API
 * using standard native fetch, compatible with Cloudflare Workers.
 */
export class GeminiService implements IHermesService {
  constructor(
    private readonly apiKey: string,
    private readonly logger: LoggerService,
  ) {}

  /**
   * Generates text content using Gemini 1.5 Flash.
   */
  public async generate(prompt: string, temperature = 0.7): Promise<string> {
    if (!this.apiKey) {
      this.logger.error('Gemini API key is not configured.');
      throw new Error('AI Provider Configuration Error: Gemini API key is missing.');
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`;

    this.logger.info('Sending generation request to Gemini API', { temperature });

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: prompt }],
            },
          ],
          generationConfig: {
            temperature,
            responseMimeType: 'text/plain',
          },
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        this.logger.error('Gemini API returned error response', {
          status: response.status,
          errorText,
        });
        throw new Error(`Gemini API Error (HTTP ${response.status}): ${errorText}`);
      }

      const data = (await response.json()) as any;
      const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!generatedText) {
        this.logger.warn('Gemini API returned empty/missing candidates content', { data });
        throw new Error('Gemini API Error: No content generated.');
      }

      return generatedText;
    } catch (error) {
      this.logger.error('Failed to communicate with Gemini API', {
        error: error instanceof Error ? error.message : String(error),
      });
      throw error;
    }
  }
}
