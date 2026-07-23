import { NotFoundError, ValidationError } from '../../types/errors.types';
import type { AttemptRepository } from '../repositories/attempt.repository';
import type { QuestionRepository } from '../repositories/question.repository';
import type { QuizRepository } from '../repositories/quiz.repository';
import type { ResultRepository } from '../repositories/result.repository';
import type {
  AttemptResponseEntity,
  QuizAttemptEntity,
  QuizResultEntity,
} from '../types/assessment.types';
import type { AnalyticsEngine } from './analytics.engine';
import type { ScoringEngine } from './scoring.engine';

export class AttemptService {
  constructor(
    private attemptRepository: AttemptRepository,
    private quizRepository: QuizRepository,
    private questionRepository: QuestionRepository,
    private resultRepository: ResultRepository,
    private scoringEngine: ScoringEngine,
    private analyticsEngine: AnalyticsEngine,
  ) {}

  public async startOrResumeAttempt(
    quizId: string,
    studentId: string,
  ): Promise<{ attempt: QuizAttemptEntity; responses: AttemptResponseEntity[] }> {
    const quiz = await this.quizRepository.findQuizById(quizId);
    if (!quiz) {
      throw new NotFoundError(`Quiz '${quizId}' not found.`, 'QUIZ_NOT_FOUND');
    }

    let attempt = await this.attemptRepository.findActiveAttempt(quizId, studentId);
    if (!attempt) {
      attempt = await this.attemptRepository.createAttempt(quizId, studentId);
    }

    const responses = await this.attemptRepository.findResponsesByAttemptId(attempt.id);
    return { attempt, responses };
  }

  public async autoSaveResponse(input: {
    attemptId: string;
    questionId: string;
    userResponse?: string | null;
    isBookmarked?: boolean;
    isMarkedForReview?: boolean;
    timeSpentSeconds?: number;
  }): Promise<AttemptResponseEntity> {
    const attempt = await this.attemptRepository.findAttemptById(input.attemptId);
    if (!attempt || attempt.status !== 'in_progress') {
      throw new ValidationError(
        'Cannot save response for an inactive or completed attempt session.',
        undefined,
        'ATTEMPT_CLOSED',
      );
    }

    return await this.attemptRepository.saveResponse(input);
  }

  public async submitAndEvaluateAttempt(attemptId: string): Promise<QuizResultEntity> {
    const attempt = await this.attemptRepository.findAttemptById(attemptId);
    if (!attempt) {
      throw new NotFoundError(`Attempt session '${attemptId}' not found.`, 'ATTEMPT_NOT_FOUND');
    }

    // Check if result already computed
    const existingResult = await this.resultRepository.findResultByAttemptId(attemptId);
    if (existingResult) {
      return existingResult;
    }

    const quiz = await this.quizRepository.findQuizById(attempt.quizId);
    if (!quiz) {
      throw new NotFoundError(`Quiz '${attempt.quizId}' not found.`, 'QUIZ_NOT_FOUND');
    }

    const questions = await this.questionRepository.queryQuestions({ quizId: attempt.quizId });
    const existingResponses = await this.attemptRepository.findResponsesByAttemptId(attemptId);
    const responseMap = new Map<string, AttemptResponseEntity>(
      existingResponses.map((r) => [r.questionId, r]),
    );

    let totalScore = 0;
    let correctCount = 0;
    let incorrectCount = 0;
    let unattemptedCount = 0;
    let totalTimeSpent = 0;
    const evaluatedResponses: AttemptResponseEntity[] = [];

    for (const q of questions) {
      const resp = responseMap.get(q.id);
      const evalRes = this.scoringEngine.evaluateResponse(q, resp?.userResponse);

      if (evalRes.isUnattempted) {
        unattemptedCount++;
      } else if (evalRes.isCorrect) {
        correctCount++;
        totalScore += evalRes.marksAwarded;
      } else {
        incorrectCount++;
        totalScore += evalRes.marksAwarded; // negative marks added (negative value)
      }

      // Ensure minimum non-negative floor if desired, or allow raw score
      const savedResp = await this.attemptRepository.saveResponse({
        attemptId,
        questionId: q.id,
        userResponse: resp?.userResponse || null,
        isCorrect: evalRes.isCorrect,
        marksAwarded: evalRes.marksAwarded,
        timeSpentSeconds: resp?.timeSpentSeconds || 0,
      });

      totalTimeSpent += resp?.timeSpentSeconds || 0;
      evaluatedResponses.push(savedResp);
    }

    // Calculate percentage
    const maxMarks = quiz.totalMarks || (questions.length > 0 ? questions.length * 4 : 100);
    const percentage = Number(((Math.max(0, totalScore) / maxMarks) * 100).toFixed(2));

    // Complete attempt session
    await this.attemptRepository.completeAttempt(attemptId, totalScore, percentage, totalTimeSpent);

    // Generate Analytics
    const analyticsData = this.analyticsEngine.generateAnalytics(questions, evaluatedResponses);

    // Compute Rank & Percentile
    const { rank, percentile } = await this.resultRepository.calculateRankAndPercentile(
      quiz.id,
      totalScore,
    );

    // Save final scorecard result
    return await this.resultRepository.createResult({
      attemptId,
      quizId: quiz.id,
      studentId: attempt.studentId,
      score: totalScore,
      totalMarks: maxMarks,
      accuracyPercentage: analyticsData.accuracyPercentage,
      correctCount,
      incorrectCount,
      unattemptedCount,
      rank,
      percentile,
      analytics: analyticsData as unknown as Record<string, unknown>,
    });
  }

  public async getAttemptResult(attemptId: string): Promise<QuizResultEntity> {
    const result = await this.resultRepository.findResultByAttemptId(attemptId);
    if (!result) {
      // If submitted but result record pending, compute it now
      return await this.submitAndEvaluateAttempt(attemptId);
    }
    return result;
  }
}
