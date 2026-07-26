// src/modules/intelligence/repositories/IntelligenceJobRepository.ts
import { DatabaseError } from '../../../types/errors.types';
import type {
  IntelligenceJobEntity,
  ExtractedContentEntity,
  AIAnalysisEntity,
  PYQAnalysisEntity,
  AIGeneratedAssetEntity,
  FlashcardItem,
  PYQQuestionDetails,
  JobStatus,
  JobStage,
} from '../types/intelligence.types';

export class IntelligenceJobRepository {
  constructor(private readonly db: D1Database) {}

  public async createJob(data: {
    id: string;
    ownerId: string | null;
    assetId: string | null;
    subject: string | null;
  }): Promise<IntelligenceJobEntity> {
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare(
          `INSERT INTO intelligence_jobs (id, owner_id, asset_id, status, stage, subject, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(data.id, data.ownerId, data.assetId, 'pending', 'upload', data.subject, now, now)
        .run();

      const created = await this.findJobById(data.id);
      if (!created) {
        throw new Error('Failed to verify created job');
      }
      return created;
    } catch (err) {
      throw new DatabaseError(`Failed to create intelligence job: ${(err as Error).message}`);
    }
  }

  public async findJobById(id: string): Promise<IntelligenceJobEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM intelligence_jobs WHERE id = ?')
        .bind(id)
        .first<Record<string, unknown>>();

      if (!row) return null;

      return {
        id: row.id as string,
        ownerId: (row.owner_id as string) || null,
        assetId: (row.asset_id as string) || null,
        status: row.status as JobStatus,
        stage: row.stage as JobStage,
        subject: (row.subject as string) || null,
        errorMessage: (row.error_message as string) || null,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      };
    } catch (err) {
      throw new DatabaseError(`Failed to find intelligence job: ${(err as Error).message}`);
    }
  }

  public async updateJobStatus(
    id: string,
    status: JobStatus,
    stage: JobStage,
    errorMessage?: string | null,
  ): Promise<void> {
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare(
          'UPDATE intelligence_jobs SET status = ?, stage = ?, error_message = ?, updated_at = ? WHERE id = ?',
        )
        .bind(status, stage, errorMessage || null, now, id)
        .run();
    } catch (err) {
      throw new DatabaseError(`Failed to update job status: ${(err as Error).message}`);
    }
  }

  public async createExtractedContent(data: {
    jobId: string;
    extractedText: string;
    formulas: string[] | null;
    tables: Record<string, any>[] | null;
    images: string[] | null;
    pageCount: number;
  }): Promise<void> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare(
          `INSERT INTO extracted_contents (id, job_id, extracted_text, formulas, tables, images, page_count, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          data.jobId,
          data.extractedText,
          data.formulas ? JSON.stringify(data.formulas) : null,
          data.tables ? JSON.stringify(data.tables) : null,
          data.images ? JSON.stringify(data.images) : null,
          data.pageCount,
          now,
        )
        .run();
    } catch (err) {
      throw new DatabaseError(`Failed to store extracted content: ${(err as Error).message}`);
    }
  }

  public async findExtractedContentByJobId(jobId: string): Promise<ExtractedContentEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM extracted_contents WHERE job_id = ?')
        .bind(jobId)
        .first<Record<string, unknown>>();

      if (!row) return null;

      return {
        id: row.id as string,
        jobId: row.job_id as string,
        extractedText: row.extracted_text as string,
        formulas: row.formulas ? JSON.parse(row.formulas as string) : null,
        tables: row.tables ? JSON.parse(row.tables as string) : null,
        images: row.images ? JSON.parse(row.images as string) : null,
        pageCount: Number(row.page_count),
        createdAt: row.created_at as string,
      };
    } catch (err) {
      throw new DatabaseError(`Failed to query extracted content: ${(err as Error).message}`);
    }
  }

  public async createAIAnalysis(data: {
    jobId: string;
    university: string | null;
    college: string | null;
    branch: string | null;
    semester: number | null;
    subject: string | null;
    module: string | null;
    unit: string | null;
    chapter: string | null;
    topic: string | null;
    subtopic: string | null;
    difficulty: 'easy' | 'medium' | 'hard' | null;
    keywords: string[] | null;
    learningOutcomes: string[] | null;
  }): Promise<void> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare(
          `INSERT INTO ai_analyses (
            id, job_id, university, college, branch, semester, subject,
            module, unit, chapter, topic, subtopic, difficulty, keywords, learning_outcomes, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          data.jobId,
          data.university,
          data.college,
          data.branch,
          data.semester,
          data.subject,
          data.module,
          data.unit,
          data.chapter,
          data.topic,
          data.subtopic,
          data.difficulty,
          data.keywords ? JSON.stringify(data.keywords) : null,
          data.learningOutcomes ? JSON.stringify(data.learningOutcomes) : null,
          now,
        )
        .run();
    } catch (err) {
      throw new DatabaseError(`Failed to store AI analysis: ${(err as Error).message}`);
    }
  }

  public async findAIAnalysisByJobId(jobId: string): Promise<AIAnalysisEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM ai_analyses WHERE job_id = ?')
        .bind(jobId)
        .first<Record<string, unknown>>();

      if (!row) return null;

      return {
        id: row.id as string,
        jobId: row.job_id as string,
        university: (row.university as string) || null,
        college: (row.college as string) || null,
        branch: (row.branch as string) || null,
        semester: row.semester ? Number(row.semester) : null,
        subject: (row.subject as string) || null,
        module: (row.module as string) || null,
        unit: (row.unit as string) || null,
        chapter: (row.chapter as string) || null,
        topic: (row.topic as string) || null,
        subtopic: (row.subtopic as string) || null,
        difficulty: (row.difficulty as any) || null,
        keywords: row.keywords ? JSON.parse(row.keywords as string) : null,
        learningOutcomes: row.learning_outcomes
          ? JSON.parse(row.learning_outcomes as string)
          : null,
        createdAt: row.created_at as string,
      };
    } catch (err) {
      throw new DatabaseError(`Failed to query AI analysis: ${(err as Error).message}`);
    }
  }

  public async createPYQAnalysis(data: {
    jobId: string;
    questions: PYQQuestionDetails[] | null;
    repeatedQuestionsCount: number;
  }): Promise<void> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare(
          `INSERT INTO pyq_analyses (id, job_id, questions, repeated_questions_count, created_at)
           VALUES (?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          data.jobId,
          data.questions ? JSON.stringify(data.questions) : null,
          data.repeatedQuestionsCount,
          now,
        )
        .run();
    } catch (err) {
      throw new DatabaseError(`Failed to store PYQ analysis: ${(err as Error).message}`);
    }
  }

  public async findPYQAnalysisByJobId(jobId: string): Promise<PYQAnalysisEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM pyq_analyses WHERE job_id = ?')
        .bind(jobId)
        .first<Record<string, unknown>>();

      if (!row) return null;

      return {
        id: row.id as string,
        jobId: row.job_id as string,
        questions: row.questions ? JSON.parse(row.questions as string) : null,
        repeatedQuestionsCount: Number(row.repeated_questions_count || 0),
        createdAt: row.created_at as string,
      };
    } catch (err) {
      throw new DatabaseError(`Failed to query PYQ analysis: ${(err as Error).message}`);
    }
  }

  public async createAIGeneratedAsset(data: {
    jobId: string;
    quizId: string | null;
    revisionNotes: string | null;
    flashcards: FlashcardItem[] | null;
    formulaSheet: string | null;
    mindMap: string | null;
  }): Promise<void> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare(
          `INSERT INTO ai_generated_assets (id, job_id, quiz_id, revision_notes, flashcards, formula_sheet, mind_map, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .bind(
          id,
          data.jobId,
          data.quizId,
          data.revisionNotes,
          data.flashcards ? JSON.stringify(data.flashcards) : null,
          data.formulaSheet,
          data.mindMap,
          now,
        )
        .run();
    } catch (err) {
      throw new DatabaseError(`Failed to store AI generated assets: ${(err as Error).message}`);
    }
  }

  public async findAIGeneratedAssetByJobId(jobId: string): Promise<AIGeneratedAssetEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM ai_generated_assets WHERE job_id = ?')
        .bind(jobId)
        .first<Record<string, unknown>>();

      if (!row) return null;

      return {
        id: row.id as string,
        jobId: row.job_id as string,
        quizId: (row.quiz_id as string) || null,
        revisionNotes: (row.revision_notes as string) || null,
        flashcards: row.flashcards ? JSON.parse(row.flashcards as string) : null,
        formulaSheet: (row.formula_sheet as string) || null,
        mindMap: (row.mind_map as string) || null,
        createdAt: row.created_at as string,
      };
    } catch (err) {
      throw new DatabaseError(`Failed to query AI generated assets: ${(err as Error).message}`);
    }
  }

  public async deleteJob(id: string): Promise<void> {
    try {
      await this.db.prepare('DELETE FROM intelligence_jobs WHERE id = ?').bind(id).run();
    } catch (err) {
      throw new DatabaseError(`Failed to delete intelligence job: ${(err as Error).message}`);
    }
  }
}
