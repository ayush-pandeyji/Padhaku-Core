// src/modules/intelligence/services/IntelligenceService.ts
import { Logger } from '../../../lib/logger/logger.service';
import { NotFoundError } from '../../../types/errors.types';
import type { StorageService } from '../../../storage/services/storage.service';
import type { IntelligenceJobRepository } from '../repositories/IntelligenceJobRepository';
import type {
  IntelligenceJobEntity,
  UploadJobResponse,
  JobStatus,
  JobStage,
} from '../types/intelligence.types';

export interface UploadOptions {
  subject: string;
  ocrMode?: boolean;
  extractFormulas?: boolean;
  generateQuiz?: boolean;
  generateNotes?: boolean;
  generateFlashcards?: boolean;
}

export class IntelligenceService {
  constructor(
    private readonly jobRepository: IntelligenceJobRepository,
    private readonly storageService: StorageService,
    private readonly queue?: Queue<any>,
  ) {}

  public async uploadAndStartJob(
    fileData: { name: string; type: string; buffer: ArrayBuffer },
    options: UploadOptions,
    userId: string,
  ): Promise<UploadJobResponse> {
    Logger.info('IntelligenceService: Received file upload request', {
      fileName: fileData.name,
      type: fileData.type,
    });

    // 1. Upload file using core StorageService
    const asset = await this.storageService.uploadAsset({
      fileName: fileData.name,
      mimeType: fileData.type,
      contentBuffer: fileData.buffer,
      ownerId: userId,
      visibility: 'private',
      module: 'intelligence',
    });

    // 2. Generate a Job ID (same as or matching the job tracker)
    const jobId = crypto.randomUUID();

    // 3. Create the job in D1
    const job = await this.jobRepository.createJob({
      id: jobId,
      ownerId: userId,
      assetId: asset.id,
      subject: options.subject,
    });

    // 4. Push message to Cloudflare Queue for async processing
    if (this.queue) {
      try {
        await this.queue.send({
          jobId,
          assetId: asset.id,
          options: {
            subject: options.subject,
            ocrMode: !!options.ocrMode,
            extractFormulas: options.extractFormulas !== false,
            generateQuiz: options.generateQuiz !== false,
            generateNotes: options.generateNotes !== false,
            generateFlashcards: options.generateFlashcards !== false,
          },
          userId,
        });
        Logger.info('IntelligenceService: Pushed job message to PDF_PROCESSING_QUEUE', { jobId });
      } catch (err) {
        Logger.error('IntelligenceService: Failed to queue job, updating to failed', {
          error: (err as Error).message,
        });
        await this.jobRepository.updateJobStatus(
          jobId,
          'failed',
          'upload',
          `Queue error: ${(err as Error).message}`,
        );
      }
    } else {
      Logger.warn('IntelligenceService: Cloudflare queue not configured. Job will remain pending.');
    }

    return {
      jobId,
      status: job.status,
      stage: job.stage,
      createdAt: job.createdAt,
    };
  }

  public async getJobStatus(id: string): Promise<IntelligenceJobEntity> {
    const job = await this.jobRepository.findJobById(id);
    if (!job) {
      throw new NotFoundError(`Intelligence job '${id}' not found.`, 'JOB_NOT_FOUND');
    }
    return job;
  }

  public async getMetadata(id: string) {
    await this.getJobStatus(id); // ensure exists
    const analysis = await this.jobRepository.findAIAnalysisByJobId(id);
    if (!analysis) {
      throw new NotFoundError(
        `Metadata for job '${id}' is not yet available.`,
        'METADATA_NOT_FOUND',
      );
    }
    return analysis;
  }

  public async getQuiz(id: string) {
    await this.getJobStatus(id);
    const asset = await this.jobRepository.findAIGeneratedAssetByJobId(id);
    if (!asset || !asset.quizId) {
      throw new NotFoundError(`Quiz for job '${id}' is not yet available.`, 'QUIZ_NOT_FOUND');
    }
    return { quizId: asset.quizId };
  }

  public async getFlashcards(id: string) {
    await this.getJobStatus(id);
    const asset = await this.jobRepository.findAIGeneratedAssetByJobId(id);
    if (!asset || !asset.flashcards) {
      throw new NotFoundError(
        `Flashcards for job '${id}' are not yet available.`,
        'FLASHCARDS_NOT_FOUND',
      );
    }
    return { flashcards: asset.flashcards };
  }

  public async getNotes(id: string) {
    await this.getJobStatus(id);
    const asset = await this.jobRepository.findAIGeneratedAssetByJobId(id);
    if (!asset || !asset.revisionNotes) {
      throw new NotFoundError(`Notes for job '${id}' are not yet available.`, 'NOTES_NOT_FOUND');
    }
    return {
      revisionNotes: asset.revisionNotes,
      formulaSheet: asset.formulaSheet,
      mindMap: asset.mindMap,
    };
  }

  public async getPyqs(id: string) {
    await this.getJobStatus(id);
    const pyq = await this.jobRepository.findPYQAnalysisByJobId(id);
    if (!pyq) {
      throw new NotFoundError(
        `PYQ Analysis for job '${id}' is not yet available.`,
        'PYQ_NOT_FOUND',
      );
    }
    return pyq;
  }

  public async reprocessJob(
    id: string,
    options: Partial<UploadOptions>,
    userId: string,
  ): Promise<void> {
    const job = await this.getJobStatus(id);
    if (!job.assetId) {
      throw new Error('Reprocessing is unavailable for jobs without uploaded assets.');
    }

    Logger.info('IntelligenceService: Requesting job reprocessing', { jobId: id });

    // Reset status to pending
    await this.jobRepository.updateJobStatus(id, 'pending', 'upload', null);

    if (this.queue) {
      await this.queue.send({
        jobId: id,
        assetId: job.assetId,
        options: {
          subject: options.subject || job.subject || 'reprocessed',
          ocrMode: options.ocrMode !== undefined ? options.ocrMode : false,
          extractFormulas: options.extractFormulas !== false,
          generateQuiz: options.generateQuiz !== false,
          generateNotes: options.generateNotes !== false,
          generateFlashcards: options.generateFlashcards !== false,
        },
        userId,
      });
    } else {
      throw new Error('Queue provider is offline.');
    }
  }

  public async deleteJob(id: string): Promise<void> {
    const job = await this.getJobStatus(id);
    if (job.assetId) {
      try {
        await this.storageService.deleteAsset(job.assetId);
      } catch (err) {
        Logger.error('IntelligenceService: Failed to delete job storage asset', {
          error: (err as Error).message,
        });
      }
    }
    await this.jobRepository.deleteJob(id);
    Logger.info('IntelligenceService: Deleted job and storage assets', { jobId: id });
  }
}
