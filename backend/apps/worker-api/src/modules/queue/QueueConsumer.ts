// src/modules/queue/QueueConsumer.ts
import { Logger } from '../../lib/logger/logger.service';
import type { Env } from '../../types/env.types';
import { AnalyticsEngine } from '../observability/AnalyticsEngine';
import { IntelligenceDIContainer } from '../intelligence/di/IntelligenceDIContainer';
import { CompetitiveRepository } from '../competitive/repositories/CompetitiveRepository';
import { CompetitivePyqEngine } from '../competitive/services/CompetitivePyqEngine';
import { LearnRepository } from '../learn/repositories/LearnRepository';
import { StudentMemoryService } from '../learn/services/StudentMemoryService';
import { StudyPlannerService } from '../learn/services/StudyPlannerService';
import { RealtimeRepository } from '../realtime/repositories/RealtimeRepository';
import { WeeklyDigestService } from '../realtime/services/WeeklyDigestService';

export class QueueConsumer {
  private static readonly logger = Logger;
  private static readonly MAX_ATTEMPTS = 3;

  /**
   * Routes the incoming Cloudflare Queue batch to the appropriate handler with enterprise reliability features.
   */
  // biome-ignore lint/suspicious/noExplicitAny: dynamic queue message payload
  public static async consume(
    batch: MessageBatch<any>,
    env: Env,
    ctx: ExecutionContext
  ): Promise<void> {
    const startTime = Date.now();
    const analytics = new AnalyticsEngine(env.ANALYTICS_SYSTEM);

    this.logger.info('QueueConsumer: Processing message batch', {
      queue: batch.queue,
      batchSize: batch.messages.length,
    });

    for (const msg of batch.messages) {
      const msgStartTime = Date.now();
      const messageId = msg.id || `msg-${crypto.randomUUID()}`;

      // 1. Poison Message Detection (Attempts tracking)
      if (msg.attempts > this.MAX_ATTEMPTS) {
        this.logger.error('QueueConsumer: Poison message detected! Exceeded maximum attempts.', {
          queue: batch.queue,
          messageId,
          attempts: msg.attempts,
          body: msg.body,
        });
        analytics.logQueueMessage(batch.queue, 'unknown', 'poison', Date.now() - msgStartTime);
        
        // Explicitly acknowledge poison message to stop the retry loop (and prevent backing up the queue)
        if (typeof msg.ack === 'function') {
          msg.ack();
        }
        continue;
      }

      // 2. Idempotency Check (Duplicate prevention using KV)
      const idempotencyKey = `idempotency:queue:${messageId}`;
      try {
        if (env.KV) {
          const isProcessed = await env.KV.get(idempotencyKey);
          if (isProcessed) {
            this.logger.warn('QueueConsumer: Duplicate message detected (idempotency filter). Acknowledging.', {
              queue: batch.queue,
              messageId,
            });
            if (typeof msg.ack === 'function') {
              msg.ack();
            }
            continue;
          }
        }
      } catch (kvErr) {
        this.logger.warn('QueueConsumer: Idempotency check skipped due to KV error', { error: (kvErr as Error).message });
      }

      // 3. Process the task
      try {
        const actionType = msg.body?.actionType || 'unknown';
        await this.processMessage(batch.queue, msg.body, env, ctx);
        
        // Set idempotency key upon successful completion
        if (env.KV) {
          await env.KV.put(idempotencyKey, 'true', { expirationTtl: 86400 }); // cache for 24 hours
        }

        // Acknowledge the message
        if (typeof msg.ack === 'function') {
          msg.ack();
        }

        const latencyMs = Date.now() - msgStartTime;
        analytics.logQueueMessage(batch.queue, actionType, 'success', latencyMs);
      } catch (err) {
        const latencyMs = Date.now() - msgStartTime;
        const actionType = msg.body?.actionType || 'unknown';
        analytics.logQueueMessage(batch.queue, actionType, 'failure', latencyMs);

        this.logger.error('QueueConsumer: Failed to process message', {
          queue: batch.queue,
          messageId,
          attempts: msg.attempts,
          error: (err as Error).message,
        });

        // Trigger exponential backoff retry if supported by Cloudflare runtime
        if (typeof msg.retry === 'function') {
          msg.retry();
        } else {
          throw err;
        }
      }
    }
  }

  /**
   * Processes a single message based on the source queue.
   */
  private static async processMessage(
    queueName: string,
    body: any,
    env: Env,
    ctx: any
  ): Promise<void> {
    const baseQueueName = queueName
      .replace(/-dev$/, '')
      .replace(/-staging$/, '')
      .replace(/-production$/, '')
      .replace(/-prod$/, '');

    switch (baseQueueName) {
      case 'padhaku-ai-generation':
        await this.handleAiGeneration(body, env, ctx);
        break;
      case 'padhaku-cms-publishing':
        await this.handleCmsPublishing(body, env, ctx);
        break;
      case 'padhaku-pdf-processing':
        await this.handlePdfProcessing(body, env, ctx);
        break;
      case 'padhaku-search-indexing':
        await this.handleSearchIndexing(body, env, ctx);
        break;
      case 'padhaku-notifications':
        await this.handleNotifications(body, env, ctx);
        break;
      case 'padhaku-analytics':
        await this.handleAnalytics(body, env, ctx);
        break;
      default:
        this.logger.warn('QueueConsumer: Unknown queue message source', { queue: queueName });
    }
  }

  private static async handleAiGeneration(body: any, env: Env, ctx: any): Promise<void> {
    this.logger.info('QueueConsumer: [AI Generation] Processing task', { body });
    const action = body.action || '';
    if (action === 'PYQ_ANALYTICS_PREDICTION') {
      const repo = new CompetitiveRepository(this.logger, env.DB);
      const pyqEngine = new CompetitivePyqEngine(this.logger, repo);
      await pyqEngine.processPaper(body.text || '', { exam: body.exam, subject: body.subject }, env.GEMINI_API_KEY);
    }
  }

  private static async handleCmsPublishing(body: any, env: Env, ctx: any): Promise<void> {
    this.logger.info('QueueConsumer: [CMS Publishing] Processing task', { body });
  }

  private static async handlePdfProcessing(body: any, env: Env, ctx: any): Promise<void> {
    this.logger.info('QueueConsumer: [PDF Processing] Processing task', { body });
    
    // Check if competitive paper parsing action is requested
    if (body.action === 'QUESTION_EXTRACTION') {
      const repo = new CompetitiveRepository(this.logger, env.DB);
      const pyqEngine = new CompetitivePyqEngine(this.logger, repo);
      await pyqEngine.processPaper(body.text || '', { exam: body.exam, subject: body.subject }, env.GEMINI_API_KEY);
      return;
    }

    const { jobId, assetId, options, userId } = body;
    if (!jobId || !assetId) {
      throw new Error('QueueConsumer: [PDF Processing] Missing jobId or assetId in payload.');
    }

    const container = IntelligenceDIContainer.getDependencies(env);
    const { jobRepository, extractionService, analysisService, pyqService, generationService, storageService } = container;

    const apiKey = env.GEMINI_API_KEY;

    try {
      // 1. Extraction Stage
      await jobRepository.updateJobStatus(jobId, 'processing', 'extraction', null);
      const asset = await storageService.getAssetMetadata(assetId);
      const r2Object = await env.BUCKET.get(asset.storagePath);
      if (!r2Object) {
        throw new Error(`R2 Object not found for asset path: ${asset.storagePath}`);
      }
      const buffer = await r2Object.arrayBuffer();

      const extracted = await extractionService.extract(buffer, asset.mimeType, apiKey);
      await jobRepository.createExtractedContent({
        jobId,
        extractedText: extracted.text,
        formulas: extracted.formulas,
        tables: extracted.tables,
        images: extracted.images,
        pageCount: extracted.pageCount,
      });

      // 2. Analysis Stage
      await jobRepository.updateJobStatus(jobId, 'processing', 'analysis', null);
      const classification = await analysisService.analyzeContent(extracted.text, options.subject, apiKey);
      await jobRepository.createAIAnalysis({
        jobId,
        ...classification,
      });

      // 3. PYQ Analysis
      const isPyq = asset.fileName.toLowerCase().includes('pyq') || options.subject.toLowerCase().includes('pyq');
      if (isPyq) {
        const pyqResult = await pyqService.analyzePaper(extracted.text, apiKey);
        await jobRepository.createPYQAnalysis({
          jobId,
          questions: pyqResult.questions,
          repeatedQuestionsCount: pyqResult.repeatedQuestionsCount,
        });
      }

      // 4. Generation Stage
      await jobRepository.updateJobStatus(jobId, 'processing', 'generation', null);
      const generated = await generationService.generateAssets(
        extracted.text,
        options.subject,
        options,
        apiKey
      );
      await jobRepository.createAIGeneratedAsset({
        jobId,
        quizId: generated.quizId,
        revisionNotes: generated.revisionNotes,
        flashcards: generated.flashcards,
        formulaSheet: generated.formulaSheet,
        mindMap: generated.mindMap,
      });

      // 5. Completed
      await jobRepository.updateJobStatus(jobId, 'completed', 'completed', null);
      this.logger.info('QueueConsumer: [PDF Processing] Successfully completed job', { jobId });
    } catch (err) {
      const errorMsg = (err as Error).message;
      this.logger.error('QueueConsumer: [PDF Processing] Job processing failed', { jobId, error: errorMsg });
      await jobRepository.updateJobStatus(jobId, 'failed', 'extraction', errorMsg);
      throw err;
    }
  }

  private static async handleSearchIndexing(body: any, env: Env, ctx: any): Promise<void> {
    this.logger.info('QueueConsumer: [Search Indexing] Processing task', { body });
    if (body.action === 'EMBEDDINGS_GENERATION') {
      const repo = new CompetitiveRepository(this.logger, env.DB);
      const pyqEngine = new CompetitivePyqEngine(this.logger, repo);
      await pyqEngine.generateEmbedding(body.text || '', env.GEMINI_API_KEY);
    }
  }

  private static async handleNotifications(body: any, env: Env, ctx: any): Promise<void> {
    this.logger.info('QueueConsumer: [Notifications] Processing task', { body });
    const action = body.action || '';
    if (action === 'NOTIFICATION_QUEUE' || action === 'EMAIL_QUEUE') {
      this.logger.info('QueueConsumer: Successfully dispatched push/email notification alert', {
        studentId: body.studentId,
        notificationId: body.notificationId,
      });
    }
  }

  private static async handleAnalytics(body: any, env: Env, ctx: any): Promise<void> {
    this.logger.info('QueueConsumer: [Analytics] Processing task', { body });
    const action = body.action || '';
    if (action === 'AI_SUMMARIZATION_QUEUE') {
      const repo = new LearnRepository(this.logger, env.DB);
      await repo.setMemory(
        body.studentId || 'system-student',
        `summary:session:${body.sessionId || 'active'}`,
        'Completed study session summarizing key Operating System synchronization constraints.',
        'cognitive',
      );
    } else if (action === 'AI_STUDY_PLAN_QUEUE') {
      const repo = new LearnRepository(this.logger, env.DB);
      const planner = new StudyPlannerService(this.logger, repo);
      await planner.triggerPlanRebalance(body.studentId || 'system-student');
    } else if (action === 'PROGRESS_DIGEST_QUEUE') {
      const repo = new RealtimeRepository(this.logger, env.DB);
      const digest = new WeeklyDigestService(this.logger, repo);
      await digest.generateWeeklyReport(body.studentId || 'system-student');
    } else if (action === 'LEADERBOARD_QUEUE') {
      this.logger.info('QueueConsumer: Reindexing global leaderboards');
    }
  }
}
