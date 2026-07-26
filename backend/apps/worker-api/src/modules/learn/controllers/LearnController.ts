// src/modules/learn/controllers/LearnController.ts

import type { Context } from 'hono';
import type { AiTutorService } from '../services/AiTutorService';
import type { DoubtSolverService } from '../services/DoubtSolverService';
import type { StudentMemoryService } from '../services/StudentMemoryService';
import type { StudyPlannerService } from '../services/StudyPlannerService';
import type { LearningGapEngine } from '../services/LearningGapEngine';
import type { RecommendationEngine } from '../services/RecommendationEngine';
import type { RevisionAssistant } from '../services/RevisionAssistant';
import type { PerformanceAnalyzer } from '../services/PerformanceAnalyzer';
import type { LearnRepository } from '../repositories/LearnRepository';

export class LearnController {
  constructor(
    private readonly tutorService: AiTutorService,
    private readonly doubtService: DoubtSolverService,
    private readonly memoryService: StudentMemoryService,
    private readonly plannerService: StudyPlannerService,
    private readonly gapEngine: LearningGapEngine,
    private readonly recEngine: RecommendationEngine,
    private readonly revisionAssistant: RevisionAssistant,
    private readonly analyzer: PerformanceAnalyzer,
    private readonly repository: LearnRepository,
  ) {}

  /**
   * POST /ai/chat
   */
  async chat(c: Context): Promise<Response> {
    const body = await c.req.json();
    const env = c.env as any;

    if (!body.sessionId || !body.message) {
      return c.json({ error: 'Missing sessionId or message' }, 400);
    }

    const studentId = body.studentId || 'system-student';

    // Fetch memory preferences to customize chat response
    const context = await this.memoryService.getStudentContext(studentId);
    const lang = context.profile.preferredLanguage;

    // Persist message in D1 chat history
    await this.repository.createChatMessage({
      sessionId: body.sessionId,
      studentId,
      sender: 'student',
      messageText: body.message,
    });

    let aiMessage = `Received your query regarding "${body.message}". (Tutor mode context style: ${context.profile.preferredExplanationStyle}, Language: ${lang})`;
    
    // Call Gemini API if key is present
    if (env.GEMINI_API_KEY) {
      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${env.GEMINI_API_KEY}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ role: 'user', parts: [{ text: body.message }] }],
          }),
        });
        if (response.ok) {
          const json = await response.json() as any;
          aiMessage = json.candidates?.[0]?.content?.parts?.[0]?.text || aiMessage;
        }
      } catch (err) {
        // Fall back gracefully
      }
    }

    // Persist AI reply
    const reply = await this.repository.createChatMessage({
      sessionId: body.sessionId,
      studentId,
      sender: 'ai',
      messageText: aiMessage,
    });

    // Push task to queue if enabled
    if (env.AI_CHAT_QUEUE) {
      await env.AI_CHAT_QUEUE.send({
        action: 'AI_SUMMARIZATION_QUEUE',
        sessionId: body.sessionId,
      });
    }

    return c.json({ reply });
  }

  /**
   * POST /ai/tutor
   */
  async tutor(c: Context): Promise<Response> {
    const body = await c.req.json();
    const env = c.env as any;

    const result = await this.tutorService.getTutoringExplanation(
      body.studentId || 'system-student',
      body.query,
      {
        subject: body.subject,
        chapter: body.chapter,
        topic: body.topic,
        tutoringType: body.tutoringType || 'concept',
      },
      env.GEMINI_API_KEY,
    );

    return c.json(result);
  }

  /**
   * POST /ai/doubt
   */
  async doubt(c: Context): Promise<Response> {
    const body = await c.req.json();
    const env = c.env as any;

    const result = await this.doubtService.resolveDoubt(
      body.studentId || 'system-student',
      body.query,
      body.subject,
      body.imageUrl,
      env.GEMINI_API_KEY,
    );

    return c.json({ doubt: result });
  }

  /**
   * POST /ai/explain
   */
  async explain(c: Context): Promise<Response> {
    const body = await c.req.json();
    const env = c.env as any;

    const result = await this.tutorService.getTutoringExplanation(
      body.studentId || 'system-student',
      body.query,
      { tutoringType: 'concept' },
      env.GEMINI_API_KEY,
    );

    return c.json(result);
  }

  /**
   * POST /ai/solve
   */
  async solve(c: Context): Promise<Response> {
    const body = await c.req.json();
    const env = c.env as any;

    const result = await this.tutorService.getTutoringExplanation(
      body.studentId || 'system-student',
      body.query,
      { tutoringType: 'numerical' },
      env.GEMINI_API_KEY,
    );

    return c.json(result);
  }

  /**
   * POST /ai/study-plan
   */
  async createStudyPlan(c: Context): Promise<Response> {
    const body = await c.req.json();
    const plan = await this.plannerService.generateStudyPlan(
      body.studentId || 'system-student',
      body.planType || 'daily_goal',
      body.targetExam,
      body.targetDate,
    );

    return c.json({ plan });
  }

  /**
   * GET /ai/recommendations
   */
  async getRecommendations(c: Context): Promise<Response> {
    const studentId = c.req.query('studentId') || 'system-student';
    const subject = c.req.query('subject') || 'Operating Systems';

    const recommendations = await this.recEngine.generateRecommendations(studentId, subject);
    return c.json({ recommendations });
  }

  /**
   * GET /ai/memory
   */
  async getMemory(c: Context): Promise<Response> {
    const studentId = c.req.query('studentId') || 'system-student';
    const context = await this.memoryService.getStudentContext(studentId);
    return c.json(context);
  }

  /**
   * GET /ai/progress
   */
  async getProgress(c: Context): Promise<Response> {
    const studentId = c.req.query('studentId') || 'system-student';
    const subject = c.req.query('subject') || 'Operating Systems';

    const result = await this.analyzer.generateReport(studentId, subject);
    return c.json(result);
  }

  /**
   * GET /ai/mastery
   */
  async getMastery(c: Context): Promise<Response> {
    const studentId = c.req.query('studentId') || 'system-student';
    const subject = c.req.query('subject') || 'Operating Systems';

    const masteries = await this.repository.getMasteryScores(studentId, subject);
    return c.json({ masteries });
  }

  /**
   * GET /ai/revision
   */
  async getRevision(c: Context): Promise<Response> {
    const studentId = c.req.query('studentId') || 'system-student';
    const subject = c.req.query('subject') || 'Operating Systems';

    const dailyCount = await this.repository.getRevisionCount(studentId, subject, 'daily');
    const weeklyCount = await this.repository.getRevisionCount(studentId, subject, 'weekly');

    return c.json({ dailyCount, weeklyCount });
  }

  /**
   * GET /ai/history
   */
  async getHistory(c: Context): Promise<Response> {
    const studentId = c.req.query('studentId') || 'system-student';
    const doubts = await this.repository.getDoubts(studentId);
    return c.json({ history: doubts });
  }

  /**
   * POST /ai/feedback
   */
  async feedback(c: Context): Promise<Response> {
    const body = await c.req.json();
    const feedback = await this.repository.createAiFeedback({
      studentId: body.studentId || 'system-student',
      targetType: body.targetType || 'chat',
      targetId: body.targetId,
      rating: body.rating,
      comment: body.comment,
    });

    return c.json({ feedback });
  }

  /**
   * POST /ai/reset-memory
   */
  async resetMemory(c: Context): Promise<Response> {
    const body = await c.req.json();
    await this.memoryService.resetMemory(body.studentId || 'system-student');
    return c.json({ message: 'Memory cleared successfully' });
  }

  /**
   * POST /ai/session
   */
  async session(c: Context): Promise<Response> {
    const body = await c.req.json();
    const session = await this.repository.createAiSession(
      body.studentId || 'system-student',
      body.subject,
    );
    return c.json({ session });
  }
}
