// src/modules/learn/tests/Learn.test.ts

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { LearnRepository } from '../repositories/LearnRepository';
import { StudentMemoryService } from '../services/StudentMemoryService';
import { AiTutorService } from '../services/AiTutorService';
import { DoubtSolverService } from '../services/DoubtSolverService';
import { StudyPlannerService } from '../services/StudyPlannerService';
import { LearningGapEngine } from '../services/LearningGapEngine';
import { RecommendationEngine } from '../services/RecommendationEngine';
import { RevisionAssistant } from '../services/RevisionAssistant';
import { PerformanceAnalyzer } from '../services/PerformanceAnalyzer';
import { QueueConsumer } from '../../queue/QueueConsumer';

describe('AI Learning System Tests', () => {
  let mockLogger: any;
  let mockDb: any;
  let mockCache: any;
  let mockCompetitiveRepo: any;
  let repo: LearnRepository;
  let memoryService: StudentMemoryService;
  let tutorService: AiTutorService;
  let doubtService: DoubtSolverService;
  let plannerService: StudyPlannerService;
  let gapEngine: LearningGapEngine;
  let recEngine: RecommendationEngine;
  let revisionAssistant: RevisionAssistant;
  let analyzer: PerformanceAnalyzer;

  beforeEach(() => {
    mockLogger = {
      info: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
      debug: vi.fn(),
    };

    // D1 database mock
    mockDb = {
      prepare: vi.fn().mockImplementation((sql: string) => {
        return {
          bind: vi.fn().mockImplementation((...args: any[]) => {
            return {
              run: vi.fn().mockResolvedValue({ success: true }),
              all: vi.fn().mockResolvedValue({ results: [], success: true }),
              first: vi.fn().mockResolvedValue({
                id: 'test_id',
                student_id: 'stud_123',
                preferred_explanation_style: 'concept-first',
                preferred_language: 'English',
                average_attention_span_minutes: 25,
                daily_study_duration_minutes: 120,
                difficulty_preference: 'medium',
                mastery_score: 0.8,
                count: 3
              }),
            };
          }),
          first: vi.fn().mockResolvedValue({
            id: 'test_id',
            student_id: 'stud_123',
            preferred_explanation_style: 'concept-first',
            preferred_language: 'English',
            average_attention_span_minutes: 25,
            daily_study_duration_minutes: 120,
            difficulty_preference: 'medium',
            mastery_score: 0.8,
            count: 3
          }),
          all: vi.fn().mockResolvedValue({ results: [], success: true }),
          run: vi.fn().mockResolvedValue({ success: true }),
        };
      }),
    };

    // KV Cache mock
    mockCache = {
      get: vi.fn().mockResolvedValue(null),
      put: vi.fn().mockResolvedValue(undefined),
      delete: vi.fn().mockResolvedValue(undefined),
    };

    mockCompetitiveRepo = {
      getQuestionsByFilters: vi.fn().mockResolvedValue([]),
    };

    repo = new LearnRepository(mockLogger, mockDb);
    memoryService = new StudentMemoryService(mockLogger, repo, mockCache);
    tutorService = new AiTutorService(mockLogger, memoryService);
    doubtService = new DoubtSolverService(mockLogger, repo, mockCompetitiveRepo);
    plannerService = new StudyPlannerService(mockLogger, repo);
    gapEngine = new LearningGapEngine(mockLogger, repo);
    recEngine = new RecommendationEngine(mockLogger, repo);
    revisionAssistant = new RevisionAssistant(mockLogger, repo);
    analyzer = new PerformanceAnalyzer(mockLogger, repo);
  });

  describe('Part 3 - Student Memory Service & Cache', () => {
    it('should fetch profile and return fallback if cache and db miss', async () => {
      const context = await memoryService.getStudentContext('stud_123');
      expect(context).toBeDefined();
      expect(context.profile.preferredExplanationStyle).toBe('concept-first');
      expect(mockCache.get).toHaveBeenCalled();
    });

    it('should persist profile preferences and clear cache', async () => {
      const updated = await memoryService.updateProfile('stud_123', {
        preferredExplanationStyle: 'beginner',
        preferredLanguage: 'Spanish',
      });

      expect(updated).toBeDefined();
      expect(mockCache.delete).toHaveBeenCalled();
    });

    it('should set memory key and values in database', async () => {
      await memoryService.setMemoryKey('stud_123', 'habits', 'morning studying');
      expect(mockDb.prepare).toHaveBeenCalled();
    });
  });

  describe('Part 1 & 2 - AI Tutor & Doubt Solver', () => {
    it('should return tutor explanation tailored to student cognitive style', async () => {
      const explanation = await tutorService.getTutoringExplanation('stud_123', 'Explain Bankers algorithm');
      expect(explanation.explanation).toBeDefined();
      expect(explanation.followUpQuestions.length).toBeGreaterThan(0);
    });

    it('should resolve doubts and return explanation alongside generated practices', async () => {
      const res = await doubtService.resolveDoubt('stud_123', 'What is Banker safety criteria?', 'OS');
      expect(res.resolvedExplanation).toBeDefined();
      expect(res.practiceQuestions).toBeDefined();
    });
  });

  describe('Part 4 - AI Study Planner', () => {
    it('should generate plans based on exam dates', async () => {
      const plan = await plannerService.generateStudyPlan('stud_123', 'exam_date_based', 'GATE', '2026-12-31');
      expect(plan.id).toBeDefined();
      expect(plan.dailyTasks.length).toBe(3);
    });

    it('should rebalance task workloads automatically upon trigger', async () => {
      const updated = await plannerService.triggerPlanRebalance('stud_123');
      expect(updated).toBeDefined();
    });
  });

  describe('Part 5 & 6 - Learning Gap & Recommendations', () => {
    it('should evaluate student learning gaps and estimate probabilities', async () => {
      const gaps = await gapEngine.evaluateGaps('stud_123', 'OS');
      expect(gaps.weakChapters.length).toBeGreaterThan(0);
      expect(gaps.passingProbability).toBeDefined();
      expect(gaps.forgettingProbability).toBeDefined();
    });

    it('should recommend study materials targeting high gaps', async () => {
      const recs = await recEngine.generateRecommendations('stud_123', 'OS');
      expect(recs.length).toBe(2);
      expect(recs[0].recommendationType).toBe('pyq');
    });
  });

  describe('Part 7 & 8 - Revision Assistant & Performance Analyzer', () => {
    it('should schedule revision event and increment logs count', async () => {
      const res = await revisionAssistant.triggerRevision('stud_123', 'OS', 'daily');
      expect(res.message).toBeDefined();
      expect(res.revisionCount).toBe(3);
    });

    it('should generate reports and return natural language insights', async () => {
      const report = await analyzer.generateReport('stud_123', 'OS');
      expect(report.report.accuracy).toBeDefined();
      expect(report.insights.length).toBe(2);
    });
  });

  describe('Part 12 - Queue Consumer Operations', () => {
    it('should process AI_SUMMARIZATION_QUEUE tasks', async () => {
      const mockMsg = {
        id: 'msg_summarize',
        attempts: 1,
        body: {
          action: 'AI_SUMMARIZATION_QUEUE',
          studentId: 'stud_123',
          sessionId: 'session_123',
        },
        ack: vi.fn(),
      };

      const mockBatch = {
        queue: 'padhaku-analytics-dev',
        messages: [mockMsg],
      };

      await QueueConsumer.consume(mockBatch as any, { DB: mockDb } as any, {} as any);
      expect(mockMsg.ack).toHaveBeenCalled();
    });

    it('should process AI_STUDY_PLAN_QUEUE tasks', async () => {
      const mockMsg = {
        id: 'msg_rebalance',
        attempts: 1,
        body: {
          action: 'AI_STUDY_PLAN_QUEUE',
          studentId: 'stud_123',
        },
        ack: vi.fn(),
      };

      const mockBatch = {
        queue: 'padhaku-analytics-dev',
        messages: [mockMsg],
      };

      await QueueConsumer.consume(mockBatch as any, { DB: mockDb } as any, {} as any);
      expect(mockMsg.ack).toHaveBeenCalled();
    });
  });
});
