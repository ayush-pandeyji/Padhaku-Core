// src/modules/intelligence/tests/Intelligence.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TxtExtractor, DocumentExtractionService } from '../services/DocumentExtractionService';
import { AIAnalysisService } from '../services/AIAnalysisService';
import { PYQIntelligenceService } from '../services/PYQIntelligenceService';
import { AIGenerationService } from '../services/AIGenerationService';
import { IntelligenceJobRepository } from '../repositories/IntelligenceJobRepository';
import { IntelligenceController } from '../controllers/IntelligenceController';

// Setup Mock D1
const mockPrepare = vi.fn().mockImplementation((sql: string) => {
  let firstResult: any = {
    id: 'job_test',
    owner_id: 'usr_test',
    asset_id: 'asset_test',
    status: 'pending',
    stage: 'upload',
    subject: 'Maths',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  if (sql && sql.includes('storage_assets')) {
    firstResult = {
      id: 'asset_test',
      owner_id: 'usr_test',
      file_name: 'test.pdf',
      file_size: 1000,
      mime_type: 'application/pdf',
      checksum: 'hash',
      visibility: 'private',
      bucket_name: 'bucket',
      storage_path: 'intelligence/test.pdf',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
  }

  return {
    bind: vi.fn().mockReturnThis(),
    run: vi.fn().mockResolvedValue({ meta: { changes: 1 } }),
    first: vi.fn().mockResolvedValue(firstResult),
    all: vi.fn().mockResolvedValue({ results: [] }),
  };
});
const mockDb = { prepare: mockPrepare } as unknown as D1Database;

describe('Document Extraction', () => {
  it('should parse text file content correctly', async () => {
    const textContent = 'This is a physics study note. $$E = mc^2$$ | Header1 | Header2 |';
    const buffer = new TextEncoder().encode(textContent).buffer as ArrayBuffer;

    const extractor = new TxtExtractor();
    const result = await extractor.extract(buffer, 'text/plain');

    expect(result.text).toContain('physics');
    expect(result.formulas).toContain('E = mc^2');
    expect(result.tables.length).toBeGreaterThan(0);
    expect(result.pageCount).toBe(1);
  });

  it('should delegate to appropriate extractor in DocumentExtractionService', async () => {
    const textContent = 'Text content';
    const buffer = new TextEncoder().encode(textContent).buffer as ArrayBuffer;

    const service = new DocumentExtractionService();
    const result = await service.extract(buffer, 'text/plain');
    expect(result.text).toBe(textContent);
  });
});

describe('AI Analysis Service', () => {
  it('should return default taxonomy if api key is missing', async () => {
    const service = new AIAnalysisService();
    const result = await service.analyzeContent('Study guide text', 'Physics');
    expect(result.subject).toBe('Physics');
    expect(result.difficulty).toBe('medium');
  });
});

describe('PYQ Intelligence Service', () => {
  it('should return basic mock pyq parsing if api key is missing', async () => {
    const service = new PYQIntelligenceService();
    const result = await service.analyzePaper('Exam paper content');
    expect(result.questions.length).toBe(1);
    expect(result.questions[0].marks).toBe(10);
  });
});

describe('AI Generation Service', () => {
  it('should call QuizEngine and return structured learning assets', async () => {
    const mockQuizEngine = {
      generateQuiz: vi.fn().mockResolvedValue({ quiz: { id: 'quiz_123' } }),
    };

    const service = new AIGenerationService(mockQuizEngine as any);
    const result = await service.generateAssets('Document text', 'Computer Science', {
      generateQuiz: true,
      generateNotes: true,
      generateFlashcards: true,
      extractFormulas: true,
    });

    expect(result.quizId).toBe('quiz_123');
    expect(result.revisionNotes).toBeDefined();
    expect(result.flashcards?.length).toBeGreaterThan(0);
  });
});

describe('Intelligence Job Repository', () => {
  it('should insert and fetch jobs correctly', async () => {
    const repo = new IntelligenceJobRepository(mockDb);
    const job = await repo.createJob({
      id: 'job_test',
      ownerId: 'usr_test',
      assetId: 'asset_test',
      subject: 'Maths',
    });

    expect(job.id).toBe('job_test');
    expect(job.subject).toBe('Maths');
    expect(mockPrepare).toHaveBeenCalled();
  });
});

describe('Intelligence Controller', () => {
  let controller: IntelligenceController;
  let mockContext: any;

  beforeEach(() => {
    controller = new IntelligenceController();
    mockContext = {
      get: vi.fn().mockImplementation((key) => {
        if (key === 'principal') return { userId: 'usr_test' };
        return null;
      }),
      req: {
        parseBody: vi.fn().mockResolvedValue({
          file: new File([new ArrayBuffer(8)], 'test.txt', { type: 'text/plain' }),
          subject: 'Engineering Physics',
        }),
        param: vi.fn().mockReturnValue('job_123'),
      },
      env: {
        DB: mockDb,
      },
    };
  });

  it('should throw AuthenticationError if principal is missing', async () => {
    mockContext.get = vi.fn().mockReturnValue(null);
    await expect(controller.upload(mockContext)).rejects.toThrow();
  });
});

import { QueueConsumer } from '../../queue/QueueConsumer';
import { IntelligenceDIContainer } from '../di/IntelligenceDIContainer';

describe('Queue Consumer Integration', () => {
  it('should process document processing queue message', async () => {
    const spy = vi.spyOn(IntelligenceDIContainer, 'getDependencies').mockReturnValue({
      storageService: {
        getAssetMetadata: vi.fn().mockResolvedValue({
          id: 'asset_test',
          ownerId: 'usr_test',
          fileName: 'test.txt',
          mimeType: 'text/plain',
          storagePath: 'intelligence/test.txt',
        }),
      } as any,
      jobRepository: {
        updateJobStatus: vi.fn(),
        createExtractedContent: vi.fn(),
        createAIAnalysis: vi.fn(),
        createPYQAnalysis: vi.fn(),
        createAIGeneratedAsset: vi.fn(),
      } as any,
      extractionService: {
        extract: vi.fn().mockResolvedValue({
          text: 'Mocked extracted text',
          formulas: null,
          tables: [],
          images: [],
          pageCount: 1,
        }),
      } as any,
      analysisService: {
        analyzeContent: vi.fn().mockResolvedValue({
          university: null,
          college: null,
          branch: null,
          semester: null,
          subject: 'Physics',
          module: null,
          unit: null,
          chapter: null,
          topic: 'Physics',
          subtopic: null,
          difficulty: 'medium',
          keywords: [],
          learningOutcomes: [],
        }),
      } as any,
      pyqService: {
        analyzePaper: vi.fn().mockResolvedValue({
          questions: [],
          repeatedQuestionsCount: 0,
        }),
      } as any,
      generationService: {
        generateAssets: vi.fn().mockResolvedValue({
          quizId: 'quiz_test',
          revisionNotes: 'Mocked notes',
          flashcards: [],
          formulaSheet: null,
          mindMap: null,
        }),
      } as any,
      intelligenceService: {} as any,
      logger: {
        info: vi.fn(),
        error: vi.fn(),
        warn: vi.fn(),
        debug: vi.fn(),
      } as any,
    });

    const mockR2Obj = {
      arrayBuffer: async () =>
        new TextEncoder().encode('Test file text $$E=mc^2$$').buffer as ArrayBuffer,
    };
    const mockBucket = {
      get: vi.fn().mockResolvedValue(mockR2Obj),
    };
    const mockEnv = {
      DB: mockDb,
      BUCKET: mockBucket,
      KV: {
        get: vi.fn().mockResolvedValue(null),
        put: vi.fn().mockResolvedValue(undefined),
      },
      GEMINI_API_KEY: 'test-api-key',
    };

    const batch = {
      queue: 'padhaku-pdf-processing-dev',
      messages: [
        {
          id: 'msg_1',
          attempts: 1,
          body: {
            jobId: 'job_test',
            assetId: 'asset_test',
            options: {
              subject: 'Physics',
              ocrMode: false,
              extractFormulas: true,
              generateQuiz: true,
              generateNotes: true,
              generateFlashcards: true,
            },
            userId: 'usr_test',
          },
          ack: vi.fn(),
          retry: vi.fn(),
        },
      ],
    };

    await QueueConsumer.consume(batch as any, mockEnv as any, {} as any);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
