// src/modules/competitive/tests/Competitive.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CompetitiveRepository } from '../repositories/CompetitiveRepository';
import { CompetitivePyqEngine } from '../services/CompetitivePyqEngine';
import { CompetitiveQuizEngine } from '../services/CompetitiveQuizEngine';
import { KnowledgeGraphService } from '../services/KnowledgeGraphService';
import { AdaptiveQuizService } from '../services/AdaptiveQuizService';
import { RevisionEngine } from '../services/RevisionEngine';
import { QueueConsumer } from '../../queue/QueueConsumer';

describe('Competitive Intelligence & Quiz System Tests', () => {
  let mockLogger: any;
  let mockDb: any;
  let repo: CompetitiveRepository;
  let pyqEngine: CompetitivePyqEngine;
  let quizEngine: CompetitiveQuizEngine;
  let graphService: KnowledgeGraphService;
  let adaptiveService: AdaptiveQuizService;
  let revisionEngine: RevisionEngine;

  beforeEach(() => {
    mockLogger = {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    };

    // Mock Cloudflare D1 Database operations
    mockDb = {
      prepare: vi.fn().mockImplementation((sql: string) => {
        return {
          bind: vi.fn().mockImplementation((...args: any[]) => {
            return {
              run: vi.fn().mockResolvedValue({ success: true }),
              all: vi.fn().mockResolvedValue({ results: [], success: true }),
              first: vi.fn().mockResolvedValue({
                id: 'test_id',
                quiz_id: 'test_quiz',
                student_id: 'test_student',
                subject_id: 'OS',
                total_marks: 100,
                marks: 4,
                negative_marks: 1,
                is_correct: 1,
                results: []
              }),
            };
          }),
          first: vi.fn().mockResolvedValue({
            id: 'test_id',
            quiz_id: 'test_quiz',
            student_id: 'test_student',
            subject_id: 'OS',
            total_marks: 100,
            marks: 4,
            negative_marks: 1,
            is_correct: 1,
            results: []
          }),
          all: vi.fn().mockResolvedValue({ results: [], success: true }),
          run: vi.fn().mockResolvedValue({ success: true }),
        };
      }),
    };

    repo = new CompetitiveRepository(mockLogger, mockDb);
    pyqEngine = new CompetitivePyqEngine(mockLogger, repo);
    quizEngine = new CompetitiveQuizEngine(mockLogger, repo, mockDb);
    graphService = new KnowledgeGraphService(mockLogger, repo);
    adaptiveService = new AdaptiveQuizService(mockLogger, repo);
    revisionEngine = new RevisionEngine(mockLogger, repo, quizEngine);
  });

  describe('Part 1 - PYQ Intelligence Engine & D1 Persistence', () => {
    it('should process exam papers and return detected metadata and extracted questions', async () => {
      const result = await pyqEngine.processPaper(
        'Sample exam paper content for GTU 2024 operating systems',
        { exam: 'GTU', subject: 'Operating Systems' }
      );

      expect(result).toBeDefined();
      expect(result.paper).toBeDefined();
      expect(result.questions.length).toBeGreaterThan(0);
      expect(result.analytics).toBeDefined();
      expect(mockDb.prepare).toHaveBeenCalled();
    });

    it('should generate embeddings for parsed questions', async () => {
      const vector = await pyqEngine.generateEmbedding('What is Bankers Algorithm?');
      expect(vector).toBeDefined();
      expect(vector.length).toBe(128);
    });
  });

  describe('Part 2 - Question Knowledge Graph', () => {
    it('should ingest questions and establish nodes and edges in the graph', async () => {
      const questions = [
        {
          id: 'q_1',
          questionNumber: '1a',
          questionText: 'Explain Semaphores',
          marks: 7,
          questionType: 'subjective',
          bloomTaxonomy: 'Understand',
          chapter: 'Synchronization',
          topic: 'Semaphores',
          keywords: ['semaphore', 'equation'],
          isNumerical: true
        }
      ];

      await graphService.ingestQuestionsToGraph('Operating Systems', questions);
      expect(mockDb.prepare).toHaveBeenCalled();
    });

    it('should retrieve related similar nodes via similarity search', async () => {
      const similar = await graphService.findSimilarConcepts('q_1');
      expect(similar).toBeDefined();
    });
  });

  describe('Part 3 & 4 - Quiz Engine & Adaptive AI Quiz Loop', () => {
    it('should generate quizzes from mixed sources', async () => {
      const res = await quizEngine.generateQuiz({
        subject: 'Operating Systems',
        source: 'mixed',
        difficulty: 'adaptive',
        selectionType: 'smart_ai',
        numQuestions: 5,
        studentId: 'stud_123',
      });

      expect(res.quizId).toBeDefined();
      expect(res.questions.length).toBe(5);
    });

    it('should submit quiz attempt responses and calculate scores with negative marking', async () => {
      const submission = await quizEngine.submitQuiz('attempt_123', [
        { questionId: 'q_1', response: ['opt_correct'] }
      ]);

      expect(submission.score).toBeDefined();
      expect(submission.accuracy).toBeDefined();
      expect(submission.analytics).toBeDefined();
    });

    it('should update student mastery, confidence, and learning gaps dynamically', async () => {
      const profile = await adaptiveService.updateStudentProfile(
        'stud_123',
        'Operating Systems',
        'Synchronization',
        'Semaphores',
        { isCorrect: true, timeSpentSeconds: 15 }
      );

      expect(profile).toBeDefined();
      expect(profile.masteryScore).toBeGreaterThan(0.5);
    });

    it('should determine next difficulty dynamically in the adaptive loop', async () => {
      const nextDiff = await adaptiveService.determineNextDifficulty('stud_123', 'OS', 'medium', true);
      expect(nextDiff).toBe('hard');

      const nextDiffDown = await adaptiveService.determineNextDifficulty('stud_123', 'OS', 'medium', false);
      expect(nextDiffDown).toBe('easy');
    });
  });

  describe('Part 7 - Revision Engine', () => {
    it('should create weak topic revision quizzes based on learning gap metrics', async () => {
      const res = await revisionEngine.generateWeakTopicQuiz('stud_123', 'Operating Systems');
      expect(res.quizId).toBeDefined();
    });

    it('should generate daily and weekly challenges', async () => {
      const daily = await revisionEngine.generateChallenge('stud_123', 'Operating Systems', 'daily');
      expect(daily.quizId).toBeDefined();
      expect(daily.questions.length).toBe(5);
    });
  });

  describe('Part 9 - Queue Consumer Workers', () => {
    it('should process QUESTION_EXTRACTION tasks from the queue', async () => {
      const mockMsg = {
        id: 'msg_123',
        attempts: 1,
        body: {
          action: 'QUESTION_EXTRACTION',
          text: 'Exam paper text',
          exam: 'GATE',
          subject: 'OS'
        },
        ack: vi.fn(),
      };

      const mockBatch = {
        queue: 'padhaku-pdf-processing-dev',
        messages: [mockMsg]
      };

      await QueueConsumer.consume(mockBatch as any, { DB: mockDb } as any, {} as any);
      expect(mockMsg.ack).toHaveBeenCalled();
    });
  });
});
