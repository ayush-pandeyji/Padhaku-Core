// src/modules/intelligence/di/IntelligenceDIContainer.ts
import { Logger } from '../../../lib/logger/logger.service';
import { StorageRepository } from '../../../storage/repositories/storage.repository';
import { R2StorageService } from '../../../storage/services/r2.service';
import { SignedUrlService } from '../../../storage/services/signed-url.service';
import { StorageService } from '../../../storage/services/storage.service';
import { AIContainer } from '../../ai/di/AIContainer';
import { IntelligenceJobRepository } from '../repositories/IntelligenceJobRepository';
import { DocumentExtractionService } from '../services/DocumentExtractionService';
import { AIAnalysisService } from '../services/AIAnalysisService';
import { PYQIntelligenceService } from '../services/PYQIntelligenceService';
import { AIGenerationService } from '../services/AIGenerationService';
import { IntelligenceService } from '../services/IntelligenceService';

export class IntelligenceDIContainer {
  public static getDependencies(env?: Partial<any>) {
    const db = env?.DB;
    const bucket = env?.BUCKET;
    const queue = env?.PDF_PROCESSING_QUEUE;

    if (!db) {
      throw new Error('Database binding DB is missing from environment.');
    }

    const logger = Logger;

    // 1. Storage Dependencies
    const storageRepo = new StorageRepository(db);
    const r2Service = new R2StorageService(bucket);
    const signedUrlService = new SignedUrlService(storageRepo);
    const storageService = new StorageService(storageRepo, r2Service, signedUrlService);

    // 2. Repositories
    const jobRepository = new IntelligenceJobRepository(db);

    // 3. AI Module Core Engines
    const aiDeps = AIContainer.getDependencies(env);

    // 4. Extraction, Analysis, PYQ, and Generation Services
    const extractionService = new DocumentExtractionService();
    const analysisService = new AIAnalysisService();
    const pyqService = new PYQIntelligenceService();
    const generationService = new AIGenerationService(aiDeps.quizEngine);

    // 5. Intelligence Coordinator Service
    const intelligenceService = new IntelligenceService(jobRepository, storageService, queue);

    return {
      storageService,
      jobRepository,
      extractionService,
      analysisService,
      pyqService,
      generationService,
      intelligenceService,
      logger,
    };
  }
}
