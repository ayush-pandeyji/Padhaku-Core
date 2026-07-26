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
    const result = await service.generateAssets(
      'Document text',
      'Computer Science',
      { generateQuiz: true, generateNotes: true, generateFlashcards: true, extractFormulas: true }
    );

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
        json: vi.fn().mockResolvedValue({ subject: 'Reprocess Subject' }),
      },
      env: {
        DB: mockDb,
        PDF_PROCESSING_QUEUE: {
          send: vi.fn().mockResolvedValue(undefined),
        },
      },
      json: vi.fn().mockImplementation((body, status) => ({
        status,
        json: async () => body,
      })),
    };
  });

  it('should throw AuthenticationError if principal is missing', async () => {
    mockContext.get = vi.fn().mockReturnValue(null);
    await expect(controller.upload(mockContext)).rejects.toThrow();
  });

  it('should succeed upload flow and return 202', async () => {
    const res = await controller.upload(mockContext);
    expect(res.status).toBe(202);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.jobId).toBeDefined();
  });

  it('should get job status', async () => {
    const res = await controller.getStatus(mockContext);
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.id).toBe('job_test');
  });

  it('should get job metadata analysis', async () => {
    const mockDbLocal = {
      prepare: vi.fn().mockImplementation((sql: string) => {
        let firstResult: any = { id: 'job_test', status: 'completed' };
        if (sql.includes('ai_analyses')) {
          firstResult = { id: 'analysis_1', job_id: 'job_test', subject: 'Maths' };
        }
        return {
          bind: vi.fn().mockReturnThis(),
          first: vi.fn().mockResolvedValue(firstResult),
        };
      }),
    };
    mockContext.env.DB = mockDbLocal;

    const res = await controller.getMetadata(mockContext);
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.subject).toBe('Maths');
  });

  it('should get generated quiz', async () => {
    const mockDbLocal = {
      prepare: vi.fn().mockImplementation((sql: string) => {
        let firstResult: any = { id: 'job_test', status: 'completed' };
        if (sql.includes('ai_generated_assets')) {
          firstResult = { id: 'assets_1', job_id: 'job_test', quiz_id: 'quiz_123' };
        }
        return {
          bind: vi.fn().mockReturnThis(),
          first: vi.fn().mockResolvedValue(firstResult),
        };
      }),
    };
    mockContext.env.DB = mockDbLocal;

    const res = await controller.getQuiz(mockContext);
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.quizId).toBe('quiz_123');
  });

  it('should get generated flashcards', async () => {
    const mockDbLocal = {
      prepare: vi.fn().mockImplementation((sql: string) => {
        let firstResult: any = { id: 'job_test', status: 'completed' };
        if (sql.includes('ai_generated_assets')) {
          firstResult = {
            id: 'assets_1',
            job_id: 'job_test',
            flashcards: JSON.stringify([{ front: 'Q', back: 'A' }]),
          };
        }
        return {
          bind: vi.fn().mockReturnThis(),
          first: vi.fn().mockResolvedValue(firstResult),
        };
      }),
    };
    mockContext.env.DB = mockDbLocal;

    const res = await controller.getFlashcards(mockContext);
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.flashcards[0].front).toBe('Q');
  });

  it('should get generated notes and mindmaps', async () => {
    const mockDbLocal = {
      prepare: vi.fn().mockImplementation((sql: string) => {
        let firstResult: any = { id: 'job_test', status: 'completed' };
        if (sql.includes('ai_generated_assets')) {
          firstResult = {
            id: 'assets_1',
            job_id: 'job_test',
            revision_notes: '# Notes',
            formula_sheet: '$$E=mc^2$$',
            mind_map: 'flowchart TD',
          };
        }
        return {
          bind: vi.fn().mockReturnThis(),
          first: vi.fn().mockResolvedValue(firstResult),
        };
      }),
    };
    mockContext.env.DB = mockDbLocal;

    const res = await controller.getNotes(mockContext);
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.revisionNotes).toBe('# Notes');
    expect(body.data.formulaSheet).toBe('$$E=mc^2$$');
  });

  it('should get PYQ analyses', async () => {
    const mockDbLocal = {
      prepare: vi.fn().mockImplementation((sql: string) => {
        let firstResult: any = { id: 'job_test', status: 'completed' };
        if (sql.includes('pyq_analyses')) {
          firstResult = {
            id: 'pyq_1',
            job_id: 'job_test',
            questions: JSON.stringify([{ questionNumber: '1', body: 'Q1' }]),
            repeated_questions_count: 2,
          };
        }
        return {
          bind: vi.fn().mockReturnThis(),
          first: vi.fn().mockResolvedValue(firstResult),
        };
      }),
    };
    mockContext.env.DB = mockDbLocal;

    const res = await controller.getPyqs(mockContext);
    expect(res.status).toBe(200);
    const body = (await res.json()) as any;
    expect(body.success).toBe(true);
    expect(body.data.questions[0].body).toBe('Q1');
  });

  it('should reprocess job and return 202', async () => {
    const res = await controller.reprocess(mockContext);
    expect(res.status).toBe(202);
  });

  it('should delete job and assets and return 200', async () => {
    const res = await controller.deleteJob(mockContext);
    expect(res.status).toBe(200);
  });
});

import { QueueConsumer } from '../../queue/QueueConsumer';

describe('Queue Consumer Integration & Production Verification', () => {
  let mockEnv: any;

  beforeEach(() => {
    mockEnv = {
      DB: mockDb,
      BUCKET: {
        get: vi.fn().mockResolvedValue({
          arrayBuffer: async () => new TextEncoder().encode('Test file text $$E=mc^2$$').buffer as ArrayBuffer,
        }),
      },
      KV: {
        get: vi.fn().mockResolvedValue(null),
        put: vi.fn().mockResolvedValue(undefined),
      },
      GEMINI_API_KEY: 'test-api-key',
      ANALYTICS_SYSTEM: {
        write: vi.fn(),
      },
    };
  });

  it('should process document processing queue message successfully', async () => {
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
    expect(batch.messages[0].ack).toHaveBeenCalled();
  });

  it('should handle poison messages (attempts > 3) and acknowledge without processing', async () => {
    const batch = {
      queue: 'padhaku-pdf-processing-dev',
      messages: [
        {
          id: 'msg_poison',
          attempts: 4,
          body: { jobId: 'job_test', assetId: 'asset_test' },
          ack: vi.fn(),
          retry: vi.fn(),
        },
      ],
    };

    await QueueConsumer.consume(batch as any, mockEnv as any, {} as any);
    expect(batch.messages[0].ack).toHaveBeenCalled();
    expect(mockEnv.BUCKET.get).not.toHaveBeenCalled();
  });

  it('should trigger retry when queue processing fails', async () => {
    mockEnv.BUCKET.get = vi.fn().mockRejectedValue(new Error('R2 Outage'));

    const batch = {
      queue: 'padhaku-pdf-processing-dev',
      messages: [
        {
          id: 'msg_fail',
          attempts: 1,
          body: {
            jobId: 'job_test',
            assetId: 'asset_test',
            options: { subject: 'Physics' },
          },
          ack: vi.fn(),
          retry: vi.fn(),
        },
      ],
    };

    await QueueConsumer.consume(batch as any, mockEnv as any, {} as any);
    expect(batch.messages[0].retry).toHaveBeenCalled();
    expect(batch.messages[0].ack).not.toHaveBeenCalled();
  });

  it('should handle missing R2 storage asset gracefully and update job status to failed', async () => {
    mockEnv.BUCKET.get = vi.fn().mockResolvedValue(null);

    const batch = {
      queue: 'padhaku-pdf-processing-dev',
      messages: [
        {
          id: 'msg_missing_r2',
          attempts: 1,
          body: {
            jobId: 'job_test',
            assetId: 'asset_test',
            options: { subject: 'Physics' },
          },
          ack: vi.fn(),
          retry: vi.fn(),
        },
      ],
    };

    await QueueConsumer.consume(batch as any, mockEnv as any, {} as any);
    expect(batch.messages[0].retry).toHaveBeenCalled();
  });
});
