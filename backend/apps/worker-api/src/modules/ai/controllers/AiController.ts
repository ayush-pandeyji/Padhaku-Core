// src/modules/ai/controllers/AiController.ts
import { Context } from 'hono';
import { AIContainer } from '../di/AIContainer';
import { noteRequestSchema, pyqQuerySchema, quizRequestSchema, socialPostRequestSchema, pdfProcessRequestSchema, currentAffairsRequestSchema } from '../validators/ai.validators';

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
      return c.json({ success: false, error: err instanceof Error ? err.message : String(err) }, 500);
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
      return c.json({ success: false, error: err instanceof Error ? err.message : String(err) }, 500);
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
      return c.json({ success: false, error: err instanceof Error ? err.message : String(err) }, 500);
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
      return c.json({ success: false, error: err instanceof Error ? err.message : String(err) }, 500);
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
      return c.json({ success: false, error: err instanceof Error ? err.message : String(err) }, 500);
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
      return c.json({ success: false, error: err instanceof Error ? err.message : String(err) }, 500);
    }
  }
}
