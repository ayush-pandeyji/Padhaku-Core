// src/modules/ai/di/AIContainer.ts
import { Logger } from '../../../lib/logger/logger.service';
import { SearchDIContainer } from '../../search/di/SearchDIContainer';
import { SearchService } from '../../search/services/SearchService';
import { ConfigurationService } from '../../search/config/ConfigurationService';
import { ContentContextBuilder } from '../content/context/ContentContextBuilder';
import { BasicContentQualityChecker } from '../content/quality/BasicContentQualityChecker';
import { MarkdownFormatter, HtmlFormatter, JsonFormatter, PlainFormatter } from '../content/formatter/MarkdownFormatter';
import { ContentPublisher } from '../content/publisher/ContentPublisher';
import { SocialPublisher } from '../social/SocialPublisher';
import { GeminiService } from '../gateway/GeminiService';
import { PromptManager } from '../prompt/PromptManager';
import { ContentGenerator } from '../content/generator/ContentGenerator';
import { NotesEngine } from '../content/notes/NotesEngine';
import { PyqRepository } from '../pyq/PyqRepository';
import { PyqEngine } from '../pyq/PyqEngine';
import { QuizRepository } from '../../../assessment/repositories/quiz.repository';
import { QuestionRepository } from '../../../assessment/repositories/question.repository';
import { QuizEngine } from '../quiz/QuizEngine';
import { SocialMediaEngine } from '../social/SocialMediaEngine';
import { StubOcrService } from '../pdf/IOcrService';
import { StubFormulaExtractor } from '../pdf/IFormulaExtractor';
import { PdfEngine } from '../pdf/PdfEngine';
import { StubLanguageProcessor } from '../currentaffairs/ILanguageProcessor';
import { CurrentAffairsEngine } from '../currentaffairs/CurrentAffairsEngine';
import { R2StorageService } from '../../../storage/services/r2.service';

import { ServiceFactory } from '../../../lib/service-factory';

/**
 * Manual Dependency Injection Container for the AI Module.
 * Wire up all engines, repositories, and services without using external DI frameworks.
 */
export class AIContainer {
  public static getDependencies(env?: Partial<any>) {
    const db = env?.DB;
    const kv = env?.KV;
    const bucket = env?.BUCKET;

    const logger = Logger;
    const configService = new ConfigurationService(env);
    // ServiceFactory resolves: HERMES_SERVICE binding → RemoteHermesServiceAdapter
    //                          GEMINI_API_KEY present → GeminiService
    //                          Neither                → LocalHermesAdapter (503 stub)
    const geminiService = ServiceFactory.getHermesService(env);
    const promptManager = new PromptManager(logger);


    // Resolve search dependencies for ContentContextBuilder
    const searchDeps = SearchDIContainer.getDependencies(env);
    const searchService = new SearchService(
      searchDeps.searchRepository,
      searchDeps.rankingEngine,
      searchDeps.filterEngine,
      searchDeps.permissionEngine,
      searchDeps.cacheManager,
      searchDeps.analyticsService,
      searchDeps.eventDispatcher,
      searchDeps.configService,
      searchDeps.logger,
    );

    const contextBuilder = new ContentContextBuilder(searchService, logger);
    const qualityChecker = new BasicContentQualityChecker();

    // Formatters
    const formatters = {
      markdown: new MarkdownFormatter(),
      html: new HtmlFormatter(),
      json: new JsonFormatter(),
      plain: new PlainFormatter(),
    };

    // R2 wrapper
    const r2Storage = bucket ? new R2StorageService(bucket) : undefined;

    // Publishers
    const publisher = new ContentPublisher(logger, kv, r2Storage);
    const socialPublisher = new SocialPublisher(logger, r2Storage);

    // Repositories
    const pyqRepository = new PyqRepository(logger, db);
    const quizRepository = new QuizRepository(db);
    const questionRepository = new QuestionRepository(db);

    // Core Content Generator
    const contentGenerator = new ContentGenerator(
      logger,
      geminiService,
      promptManager,
      contextBuilder,
      qualityChecker,
      publisher,
      formatters,
      configService,
    );

    // Notes Engine
    const notesEngine = new NotesEngine(
      logger,
      geminiService,
      promptManager,
      contextBuilder,
      qualityChecker,
      publisher,
      formatters,
      configService,
    );

    // PYQ Engine
    const pyqEngine = new PyqEngine(
      logger,
      pyqRepository,
      contentGenerator,
      notesEngine,
    );

    // Quiz Engine
    const quizEngine = new QuizEngine(
      logger,
      quizRepository,
      questionRepository,
      contentGenerator,
    );

    // Social Engine
    const socialMediaEngine = new SocialMediaEngine(
      logger,
      contentGenerator,
      socialPublisher,
    );

    // PDF Engine
    const ocrService = new StubOcrService(logger);
    const formulaExtractor = new StubFormulaExtractor(logger);
    const pdfEngine = new PdfEngine(
      logger,
      r2Storage,
      ocrService,
      formulaExtractor,
      notesEngine,
      quizEngine,
    );

    // Current Affairs Engine
    const languageProcessor = new StubLanguageProcessor(logger);
    const currentAffairsEngine = new CurrentAffairsEngine(
      logger,
      contentGenerator,
      languageProcessor,
      quizEngine,
      socialMediaEngine,
    );

    return {
      configService,
      geminiService,
      promptManager,
      contextBuilder,
      qualityChecker,
      contentGenerator,
      notesEngine,
      pyqEngine,
      quizEngine,
      socialMediaEngine,
      pdfEngine,
      currentAffairsEngine,
      logger,
    };
  }
}
