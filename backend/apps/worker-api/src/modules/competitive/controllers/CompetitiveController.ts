// src/modules/competitive/controllers/CompetitiveController.ts

import type { Context } from 'hono';
import type { CompetitivePyqEngine } from '../services/CompetitivePyqEngine';
import type { CompetitiveQuizEngine } from '../services/CompetitiveQuizEngine';
import type { KnowledgeGraphService } from '../services/KnowledgeGraphService';
import type { AdaptiveQuizService } from '../services/AdaptiveQuizService';
import type { RevisionEngine } from '../services/RevisionEngine';
import type { CompetitiveRepository } from '../repositories/CompetitiveRepository';

export class CompetitiveController {
  constructor(
    private readonly pyqEngine: CompetitivePyqEngine,
    private readonly quizEngine: CompetitiveQuizEngine,
    private readonly graphService: KnowledgeGraphService,
    private readonly adaptiveService: AdaptiveQuizService,
    private readonly revisionEngine: RevisionEngine,
    private readonly repository: CompetitiveRepository,
    private readonly db: any, // Cloudflare D1
  ) {}

  /**
   * POST /upload-paper
   */
  async uploadPaper(c: Context): Promise<Response> {
    const body = await c.req.parseBody();
    const file = body.file as File;
    const exam = (body.exam as string) || 'GATE';
    const subject = (body.subject as string) || 'Operating Systems';
    const env = c.env as any;

    if (!file) {
      return c.json({ error: 'No paper file provided' }, 400);
    }

    // Read file text
    const text = await file.text();
    
    // Process paper (Gemini + R2 storage + D1 mapping)
    const result = await this.pyqEngine.processPaper(
      text,
      { exam, subject },
      env.GEMINI_API_KEY,
    );

    // Ingest extracted questions to knowledge graph
    await this.graphService.ingestQuestionsToGraph(subject, result.questions);

    // Push task to Queue (PDF_PROCESSING_QUEUE or search indexing)
    if (env.PDF_PROCESSING_QUEUE) {
      await env.PDF_PROCESSING_QUEUE.send({
        action: 'QUESTION_EXTRACTION',
        paperId: result.paper.id,
      });
    }

    return c.json({
      message: 'Paper processed and intelligence analytics created successfully',
      paper: result.paper,
      questionsCount: result.questions.length,
      analytics: result.analytics,
    }, 201);
  }

  /**
   * GET /question/:id
   */
  async getQuestion(c: Context): Promise<Response> {
    const id = c.req.param('id');
    if (!id) {
      return c.json({ error: 'Missing question ID' }, 400);
    }
    const question = await this.repository.getQuestionById(id);
    if (!question) {
      return c.json({ error: 'Question not found' }, 404);
    }

    // Similarity search via graph nodes
    const similar = await this.graphService.findSimilarConcepts(id);

    return c.json({ question, similar });
  }

  /**
   * GET /questions
   */
  async getQuestions(c: Context): Promise<Response> {
    const subject = c.req.query('subject');
    const topic = c.req.query('topic');
    const chapter = c.req.query('chapter');
    const difficulty = c.req.query('difficulty');
    const exam = c.req.query('exam');
    const year = c.req.query('year') ? parseInt(c.req.query('year')!) : undefined;
    const questionType = c.req.query('questionType');
    const keyword = c.req.query('keyword');

    const questions = await this.repository.getQuestionsByFilters({
      subject,
      topic,
      chapter,
      difficulty,
      exam,
      year,
      questionType,
      keyword,
    });

    return c.json({ questions });
  }

  /**
   * GET /predict
   */
  async predict(c: Context): Promise<Response> {
    const subject = c.req.query('subject') || 'Operating Systems';
    const exam = c.req.query('exam') || 'GATE';

    const analytics = await this.repository.getAnalytics(subject, exam);
    if (!analytics) {
      return c.json({ error: 'No analytics available for this exam and subject' }, 404);
    }

    return c.json({
      subject,
      exam,
      predictedImportantTopics: analytics.predictedImportantTopics,
      predictedProbableQuestions: analytics.predictedProbableQuestions,
    });
  }

  /**
   * POST /quiz/generate
   */
  async generateQuiz(c: Context): Promise<Response> {
    const body = await c.req.json();
    const env = c.env as any;

    const quiz = await this.quizEngine.generateQuiz({
      subject: body.subject,
      source: body.source || 'mixed',
      difficulty: body.difficulty || 'medium',
      selectionType: body.selectionType || 'random',
      numQuestions: body.numQuestions || 5,
      studentId: body.studentId || 'system-student',
      title: body.title,
      options: body.options,
    }, env.GEMINI_API_KEY);

    return c.json(quiz, 201);
  }

  /**
   * POST /quiz/start
   */
  async startQuiz(c: Context): Promise<Response> {
    const body = await c.req.json();
    const attemptId = crypto.randomUUID();

    await this.db
      .prepare(
        `INSERT INTO quiz_attempts (id, quiz_id, student_id, attempt_number, status, started_at)
         VALUES (?, ?, ?, 1, 'in_progress', ?)`,
      )
      .bind(attemptId, body.quizId, body.studentId || 'system-student', new Date().toISOString())
      .run();

    return c.json({ attemptId, message: 'Quiz attempt started successfully' }, 201);
  }

  /**
   * POST /quiz/submit
   */
  async submitQuiz(c: Context): Promise<Response> {
    const body = await c.req.json();
    const result = await this.quizEngine.submitQuiz(body.attemptId, body.answers);

    // Run adaptive student updates
    const attempt = await this.db.prepare('SELECT * FROM quiz_attempts WHERE id = ?').bind(body.attemptId).first();
    if (attempt) {
      const questions = await this.db.prepare('SELECT * FROM quiz_questions WHERE quiz_id = ?').bind(attempt.quiz_id).all();
      const questionList = questions.results || [];
      for (const q of questionList) {
        const isCorrect = result.analytics.correctCount > 0;
        await this.adaptiveService.updateStudentProfile(
          attempt.student_id,
          q.subject_id,
          q.chapter || 'Chapter 1',
          q.topic_id || 'Topic General',
          { isCorrect, timeSpentSeconds: 15 },
        );
      }
    }

    return c.json(result);
  }

  /**
   * GET /quiz/result
   */
  async getQuizResult(c: Context): Promise<Response> {
    const attemptId = c.req.query('attemptId');
    if (!attemptId) return c.json({ error: 'Missing attemptId' }, 400);

    const result = await this.db.prepare('SELECT * FROM quiz_results WHERE attempt_id = ?').bind(attemptId).first();
    if (!result) return c.json({ error: 'Result scorecard not found' }, 404);

    return c.json({ result });
  }

  /**
   * GET /quiz/analytics
   */
  async getQuizAnalytics(c: Context): Promise<Response> {
    const studentId = c.req.query('studentId') || 'system-student';
    const analytics = await this.repository.getStudentQuizAnalytics(studentId);
    return c.json({ analytics });
  }

  /**
   * GET /pyq/repeated
   */
  async getRepeatedQuestions(c: Context): Promise<Response> {
    const subject = c.req.query('subject') || 'Operating Systems';
    const exam = c.req.query('exam') || 'GATE';

    const analytics = await this.repository.getAnalytics(subject, exam);
    return c.json({
      repeatedConcepts: analytics?.repeatedConcepts || [],
      mostRepeatedDefinitions: analytics?.mostRepeatedDefinitions || [],
    });
  }

  /**
   * GET /pyq/trends
   */
  async getTrends(c: Context): Promise<Response> {
    const subject = c.req.query('subject') || 'Operating Systems';
    const exam = c.req.query('exam') || 'GATE';

    const analytics = await this.repository.getAnalytics(subject, exam);
    return c.json({
      chapterWeightage: analytics?.chapterWeightage || {},
      topicWeightage: analytics?.topicWeightage || {},
      unitWeightage: analytics?.unitWeightage || {},
      trendsOverYears: analytics?.trendsOverYears || {},
      patternChanges: analytics?.patternChanges || '',
    });
  }

  /**
   * GET /pyq/frequency
   */
  async getFrequency(c: Context): Promise<Response> {
    const subject = c.req.query('subject') || 'Operating Systems';
    const questions = await this.repository.getQuestionsByFilters({ subject });

    // Count question body duplicate frequency matching
    const frequencies = questions.map(q => ({
      questionText: q.questionText,
      chapter: q.chapter,
      topic: q.topic,
      frequency: q.repeatedFlag ? 3 : 1,
    }));

    return c.json({ frequencies });
  }

  /**
   * GET /pyq/prediction
   */
  async getPredictions(c: Context): Promise<Response> {
    const subject = c.req.query('subject') || 'Operating Systems';
    const exam = c.req.query('exam') || 'GATE';

    const analytics = await this.repository.getAnalytics(subject, exam);
    return c.json({
      predictedImportantTopics: analytics?.predictedImportantTopics || [],
      predictedProbableQuestions: analytics?.predictedProbableQuestions || [],
    });
  }

  /**
   * POST /revision/generate
   */
  async generateRevisionQuiz(c: Context): Promise<Response> {
    const body = await c.req.json();
    const env = c.env as any;

    const quiz = await this.revisionEngine.generateWeakTopicQuiz(
      body.studentId || 'system-student',
      body.subject,
      env.GEMINI_API_KEY,
    );

    return c.json(quiz, 201);
  }

  /**
   * POST /mock/create
   */
  async createMock(c: Context): Promise<Response> {
    const body = await c.req.json();
    const env = c.env as any;

    const challenge = await this.revisionEngine.generateChallenge(
      body.studentId || 'system-student',
      body.subject,
      'mock',
      env.GEMINI_API_KEY,
    );

    return c.json(challenge, 201);
  }

  /**
   * GET /dashboard
   */
  async getDashboard(c: Context): Promise<Response> {
    const studentId = c.req.query('studentId') || 'system-student';
    const subject = c.req.query('subject') || 'Operating Systems';

    const profiles = await this.repository.getStudentKnowledgeProfiles(studentId, subject);
    const analytics = await this.repository.getStudentQuizAnalytics(studentId);

    // Calculate aggregated student stats
    const averageAccuracy = analytics.length > 0
      ? analytics.reduce((sum, item) => sum + item.accuracy, 0) / analytics.length
      : 0;

    const streak = analytics.length; // streak matches attempt count for demo

    return c.json({
      studentId,
      subject,
      averageAccuracy,
      streak,
      profilesCount: profiles.length,
      topicsMasteredCount: profiles.filter(p => p.masteryScore > 0.8).length,
      weakTopicsCount: profiles.filter(p => p.learningGapScore > 0.5).length,
    });
  }

  /**
   * GET /history
   */
  async getHistory(c: Context): Promise<Response> {
    const studentId = c.req.query('studentId') || 'system-student';
    const attempts = await this.db
      .prepare('SELECT * FROM quiz_attempts WHERE student_id = ? ORDER BY started_at DESC')
      .bind(studentId)
      .all();

    return c.json({ history: attempts.results || [] });
  }
}
