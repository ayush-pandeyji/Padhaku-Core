// src/modules/ai/controllers/AiController.ts
import { Context } from 'hono';
import { AIContainer } from '../di/AIContainer';
import {
  noteRequestSchema,
  pyqQuerySchema,
  quizRequestSchema,
  socialPostRequestSchema,
  pdfProcessRequestSchema,
  currentAffairsRequestSchema,
} from '../validators/ai.validators';

import { streamSSE } from 'hono/streaming';

export class AiController {
  /**
   * Notes Generation Engine Handler
   */
  public async generateNotes(c: Context): Promise<Response> {
    try {
      const body = await c.req.json();
      const validation = noteRequestSchema.safeParse(body);
      if (!validation.success) {
        return c.json({ success: false, errors: validation.error.format() }, 400);
      }

      const deps = AIContainer.getDependencies(c.env);
      const result = await deps.notesEngine.generate(validation.data as any);
      return c.json({ success: true, data: result });
    } catch (err) {
      return c.json(
        { success: false, error: err instanceof Error ? err.message : String(err) },
        500,
      );
    }
  }

  /**
   * PYQ Intelligence Engine Handler
   */
  public async analysePyq(c: Context): Promise<Response> {
    try {
      const body = await c.req.json();
      const validation = pyqQuerySchema.safeParse(body);
      if (!validation.success) {
        return c.json({ success: false, errors: validation.error.format() }, 400);
      }

      const deps = AIContainer.getDependencies(c.env);
      const result = await deps.pyqEngine.analyse(validation.data as any);
      return c.json({ success: true, data: result });
    } catch (err) {
      return c.json(
        { success: false, error: err instanceof Error ? err.message : String(err) },
        500,
      );
    }
  }

  /**
   * Quiz & Assessment AI Engine Handler
   */
  public async generateQuiz(c: Context): Promise<Response> {
    try {
      const body = await c.req.json();
      const validation = quizRequestSchema.safeParse(body);
      if (!validation.success) {
        return c.json({ success: false, errors: validation.error.format() }, 400);
      }

      const deps = AIContainer.getDependencies(c.env);
      const result = await deps.quizEngine.generateQuiz(validation.data as any);
      return c.json({ success: true, data: result });
    } catch (err) {
      return c.json(
        { success: false, error: err instanceof Error ? err.message : String(err) },
        500,
      );
    }
  }

  /**
   * Social Media & Creative Studio Handler
   */
  public async generateSocialPost(c: Context): Promise<Response> {
    try {
      const body = await c.req.json();
      const validation = socialPostRequestSchema.safeParse(body);
      if (!validation.success) {
        return c.json({ success: false, errors: validation.error.format() }, 400);
      }

      const deps = AIContainer.getDependencies(c.env);
      const result = await deps.socialMediaEngine.generatePost(validation.data as any);
      return c.json({ success: true, data: result });
    } catch (err) {
      return c.json(
        { success: false, error: err instanceof Error ? err.message : String(err) },
        500,
      );
    }
  }

  /**
   * PDF Intelligence Handler
   */
  public async processPdf(c: Context): Promise<Response> {
    try {
      const body = await c.req.json();
      const validation = pdfProcessRequestSchema.safeParse(body);
      if (!validation.success) {
        return c.json({ success: false, errors: validation.error.format() }, 400);
      }

      const deps = AIContainer.getDependencies(c.env);
      const result = await deps.pdfEngine.processPdf(validation.data as any);
      return c.json({ success: true, data: result });
    } catch (err) {
      return c.json(
        { success: false, error: err instanceof Error ? err.message : String(err) },
        500,
      );
    }
  }

  /**
   * Current Affairs Automation Handler
   */
  public async generateCurrentAffairsDigest(c: Context): Promise<Response> {
    try {
      const body = await c.req.json();
      const validation = currentAffairsRequestSchema.safeParse(body);
      if (!validation.success) {
        return c.json({ success: false, errors: validation.error.format() }, 400);
      }

      const deps = AIContainer.getDependencies(c.env);
      const result = await deps.currentAffairsEngine.generateDigest(validation.data as any);
      return c.json({ success: true, data: result });
    } catch (err) {
      return c.json(
        { success: false, error: err instanceof Error ? err.message : String(err) },
        500,
      );
    }
  }

  /**
   * Sprint 7: SSE Streaming AI Chat / Doubt Solver Handler
   */
  public async streamChat(c: Context): Promise<Response> {
    const apiKey = c.env.GEMINI_API_KEY;
    if (!apiKey) {
      return c.json({ success: false, error: 'GEMINI_API_KEY is not configured.' }, 503);
    }

    let body: any;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ success: false, error: 'Invalid JSON request body.' }, 400);
    }

    const messages = body.messages || [];
    if (!Array.isArray(messages)) {
      return c.json({ success: false, error: 'messages array is required.' }, 400);
    }

    const contents = messages.map((m: any) => ({
      role: m.role === 'model' || m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content || m.text || '' }],
    }));

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:streamGenerateContent?key=${apiKey}`;

    return streamSSE(c, async (stream) => {
      try {
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents,
            systemInstruction: {
              parts: [
                {
                  text: 'You are an academic tutor for engineering students. Help students learn with clear, accurate explanations using Markdown formatting. Remind users to verify important academic facts when appropriate.',
                },
              ],
            },
            generationConfig: {
              temperature: 0.4,
              responseMimeType: 'text/plain',
            },
          }),
        });

        if (!response.ok || !response.body) {
          const errText = await response.text();
          await stream.writeSSE({
            event: 'error',
            data: JSON.stringify({
              message: `Gemini API returned HTTP ${response.status}: ${errText}`,
            }),
          });
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });

          let boundary = buffer.indexOf('\n');
          while (boundary !== -1) {
            let line = buffer.substring(0, boundary).trim();
            buffer = buffer.substring(boundary + 1);

            if (line.startsWith('[')) line = line.substring(1);
            if (line.startsWith(',')) line = line.substring(1);
            line = line.trim();
            if (line.endsWith(']')) line = line.substring(0, line.length - 1).trim();

            if (line) {
              try {
                const json = JSON.parse(line);
                const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
                if (text) {
                  await stream.writeSSE({
                    event: 'message',
                    data: JSON.stringify({ text }),
                  });
                }
              } catch {
                // Restore incomplete JSON line to buffer
                buffer = line + '\n' + buffer;
                break;
              }
            }
            boundary = buffer.indexOf('\n');
          }
        }
      } catch (err: any) {
        await stream.writeSSE({
          event: 'error',
          data: JSON.stringify({ message: err.message || String(err) }),
        });
      }
    });
  }
}
