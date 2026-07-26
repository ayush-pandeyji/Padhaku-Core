// src/modules/competitive/repositories/CompetitiveRepository.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type {
  PyqPaper,
  PyqExtractedQuestion,
  PyqAnalytics,
  KnowledgeNode,
  KnowledgeEdge,
  StudentKnowledgeProfile,
  StudentQuizAnalytics,
} from '../types/competitive.types';

export class CompetitiveRepository {
  constructor(
    private readonly logger: LoggerService,
    private readonly db: any, // Cloudflare D1 Database binding
  ) {}

  // --- PYQ Papers ---

  async createPaper(paper: Omit<PyqPaper, 'createdAt' | 'updatedAt'>): Promise<PyqPaper> {
    const now = new Date().toISOString();
    const query = `
      INSERT INTO pyq_papers (
        id, university, exam, course, branch, semester, subject, subject_code,
        exam_type, session, year, month, marks, duration_minutes, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await this.db
      .prepare(query)
      .bind(
        paper.id,
        paper.university ?? null,
        paper.exam,
        paper.course ?? null,
        paper.branch ?? null,
        paper.semester ?? null,
        paper.subject,
        paper.subjectCode ?? null,
        paper.examType ?? 'regular',
        paper.session ?? null,
        paper.year,
        paper.month ?? null,
        paper.marks ?? null,
        paper.durationMinutes ?? null,
        now,
        now,
      )
      .run();

    return { ...paper, createdAt: now, updatedAt: now };
  }

  async getPaperById(id: string): Promise<PyqPaper | null> {
    const res = await this.db.prepare('SELECT * FROM pyq_papers WHERE id = ?').bind(id).first();
    if (!res) return null;
    return this.mapPaper(res);
  }

  // --- PYQ Extracted Questions ---

  async insertExtractedQuestion(q: Omit<PyqExtractedQuestion, 'createdAt' | 'updatedAt'>): Promise<PyqExtractedQuestion> {
    const now = new Date().toISOString();
    const query = `
      INSERT INTO pyq_extracted_questions (
        id, paper_id, question_number, question_text, marks, question_type, difficulty,
        bloom_taxonomy, keywords, chapter, unit, topic, subtopic, is_numerical, is_theory,
        diagram_present, repeated_flag, expected_time_seconds, question_embedding, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await this.db
      .prepare(query)
      .bind(
        q.id,
        q.paperId ?? null,
        q.questionNumber,
        q.questionText,
        q.marks,
        q.questionType,
        q.difficulty,
        q.bloomTaxonomy,
        q.keywords ? JSON.stringify(q.keywords) : null,
        q.chapter ?? null,
        q.unit ?? null,
        q.topic ?? null,
        q.subtopic ?? null,
        q.isNumerical ? 1 : 0,
        q.isTheory ? 1 : 0,
        q.diagramPresent ? 1 : 0,
        q.repeatedFlag ? 1 : 0,
        q.expectedTimeSeconds ?? null,
        q.questionEmbedding ? JSON.stringify(q.questionEmbedding) : null,
        now,
        now,
      )
      .run();

    return { ...q, createdAt: now, updatedAt: now };
  }

  async getQuestionsByFilters(filters: {
    subject?: string;
    topic?: string;
    chapter?: string;
    difficulty?: string;
    exam?: string;
    year?: number;
    questionType?: string;
    keyword?: string;
    limit?: number;
  }): Promise<PyqExtractedQuestion[]> {
    let query = `
      SELECT q.* FROM pyq_extracted_questions q
      LEFT JOIN pyq_papers p ON q.paper_id = p.id
      WHERE 1=1
    `;
    const params: any[] = [];

    if (filters.subject) {
      query += ` AND p.subject = ?`;
      params.push(filters.subject);
    }
    if (filters.topic) {
      query += ` AND q.topic = ?`;
      params.push(filters.topic);
    }
    if (filters.chapter) {
      query += ` AND q.chapter = ?`;
      params.push(filters.chapter);
    }
    if (filters.difficulty) {
      query += ` AND q.difficulty = ?`;
      params.push(filters.difficulty);
    }
    if (filters.exam) {
      query += ` AND p.exam = ?`;
      params.push(filters.exam);
    }
    if (filters.year) {
      query += ` AND p.year = ?`;
      params.push(filters.year);
    }
    if (filters.questionType) {
      query += ` AND q.question_type = ?`;
      params.push(filters.questionType);
    }
    if (filters.keyword) {
      query += ` AND (q.question_text LIKE ? OR q.keywords LIKE ?)`;
      params.push(`%${filters.keyword}%`, `%${filters.keyword}%`);
    }

    const limit = filters.limit ?? 50;
    query += ` ORDER BY q.created_at DESC LIMIT ?`;
    params.push(limit);

    const { results } = await this.db.prepare(query).bind(...params).all();
    return (results || []).map((r: any) => this.mapQuestion(r));
  }

  async getQuestionById(id: string): Promise<PyqExtractedQuestion | null> {
    const res = await this.db.prepare('SELECT * FROM pyq_extracted_questions WHERE id = ?').bind(id).first();
    if (!res) return null;
    return this.mapQuestion(res);
  }

  // --- PYQ Analytics ---

  async upsertAnalytics(analytics: Omit<PyqAnalytics, 'createdAt' | 'updatedAt'>): Promise<PyqAnalytics> {
    const now = new Date().toISOString();
    const query = `
      INSERT INTO pyq_analytics (
        id, subject, exam, repeated_concepts, frequent_topics, important_derivations,
        important_numericals, most_repeated_definitions, chapter_weightage, topic_weightage,
        unit_weightage, trends_over_years, pattern_changes, difficulty_evolution,
        predicted_important_topics, predicted_probable_questions, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(subject, exam) DO UPDATE SET
        repeated_concepts = excluded.repeated_concepts,
        frequent_topics = excluded.frequent_topics,
        important_derivations = excluded.important_derivations,
        important_numericals = excluded.important_numericals,
        most_repeated_definitions = excluded.most_repeated_definitions,
        chapter_weightage = excluded.chapter_weightage,
        topic_weightage = excluded.topic_weightage,
        unit_weightage = excluded.unit_weightage,
        trends_over_years = excluded.trends_over_years,
        pattern_changes = excluded.pattern_changes,
        difficulty_evolution = excluded.difficulty_evolution,
        predicted_important_topics = excluded.predicted_important_topics,
        predicted_probable_questions = excluded.predicted_probable_questions,
        updated_at = excluded.updated_at
    `;
    await this.db
      .prepare(query)
      .bind(
        analytics.id,
        analytics.subject,
        analytics.exam,
        JSON.stringify(analytics.repeatedConcepts),
        JSON.stringify(analytics.frequentTopics),
        JSON.stringify(analytics.importantDerivations),
        JSON.stringify(analytics.importantNumericals),
        JSON.stringify(analytics.mostRepeatedDefinitions),
        JSON.stringify(analytics.chapterWeightage),
        JSON.stringify(analytics.topicWeightage),
        JSON.stringify(analytics.unitWeightage),
        JSON.stringify(analytics.trendsOverYears),
        analytics.patternChanges ?? null,
        analytics.difficultyEvolution ? JSON.stringify(analytics.difficultyEvolution) : null,
        JSON.stringify(analytics.predictedImportantTopics),
        JSON.stringify(analytics.predictedProbableQuestions),
        now,
        now,
      )
      .run();

    return { ...analytics, createdAt: now, updatedAt: now };
  }

  async getAnalytics(subject: string, exam: string): Promise<PyqAnalytics | null> {
    const res = await this.db
      .prepare('SELECT * FROM pyq_analytics WHERE subject = ? AND exam = ?')
      .bind(subject, exam)
      .first();
    if (!res) return null;
    return this.mapAnalytics(res);
  }

  // --- Question Knowledge Graph ---

  async createKnowledgeNode(node: KnowledgeNode): Promise<void> {
    const query = `
      INSERT INTO question_knowledge_nodes (id, node_type, name, description, meta_payload, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    await this.db
      .prepare(query)
      .bind(node.id, node.nodeType, node.name, node.description ?? null, node.metaPayload ? JSON.stringify(node.metaPayload) : null, node.createdAt)
      .run();
  }

  async createKnowledgeEdge(edge: KnowledgeEdge): Promise<void> {
    const query = `
      INSERT INTO question_knowledge_edges (id, source_node_id, target_node_id, relation_type, weight, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(source_node_id, target_node_id, relation_type) DO UPDATE SET weight = excluded.weight
    `;
    await this.db
      .prepare(query)
      .bind(edge.id, edge.sourceNodeId, edge.targetNodeId, edge.relationType, edge.weight, edge.createdAt)
      .run();
  }

  async getRelatedNodes(nodeId: string): Promise<Array<{ node: KnowledgeNode; relation: string; weight: number }>> {
    const query = `
      SELECT n.*, e.relation_type, e.weight FROM question_knowledge_nodes n
      JOIN question_knowledge_edges e ON n.id = e.target_node_id
      WHERE e.source_node_id = ?
      UNION
      SELECT n.*, e.relation_type, e.weight FROM question_knowledge_nodes n
      JOIN question_knowledge_edges e ON n.id = e.source_node_id
      WHERE e.target_node_id = ?
    `;
    const { results } = await this.db.prepare(query).bind(nodeId, nodeId).all();
    return (results || []).map((r: any) => ({
      node: {
        id: r.id,
        nodeType: r.node_type,
        name: r.name,
        description: r.description,
        metaPayload: r.meta_payload ? JSON.parse(r.meta_payload) : undefined,
        createdAt: r.created_at,
      },
      relation: r.relation_type,
      weight: r.weight,
    }));
  }

  // --- Student Knowledge Profiles ---

  async upsertStudentKnowledgeProfile(profile: Omit<StudentKnowledgeProfile, 'createdAt' | 'updatedAt'>): Promise<StudentKnowledgeProfile> {
    const now = new Date().toISOString();
    const query = `
      INSERT INTO student_knowledge_profiles (
        id, student_id, subject, chapter, topic, mastery_score, confidence_score,
        learning_gap_score, forgetting_probability, last_reviewed_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(student_id, subject, chapter, topic) DO UPDATE SET
        mastery_score = excluded.mastery_score,
        confidence_score = excluded.confidence_score,
        learning_gap_score = excluded.learning_gap_score,
        forgetting_probability = excluded.forgetting_probability,
        last_reviewed_at = excluded.last_reviewed_at,
        updated_at = excluded.updated_at
    `;
    await this.db
      .prepare(query)
      .bind(
        profile.id,
        profile.studentId,
        profile.subject,
        profile.chapter,
        profile.topic,
        profile.masteryScore,
        profile.confidenceScore,
        profile.learningGapScore,
        profile.forgettingProbability,
        profile.lastReviewedAt ?? null,
        now,
        now,
      )
      .run();

    return { ...profile, createdAt: now, updatedAt: now };
  }

  async getStudentKnowledgeProfiles(studentId: string, subject?: string): Promise<StudentKnowledgeProfile[]> {
    let query = 'SELECT * FROM student_knowledge_profiles WHERE student_id = ?';
    const params = [studentId];
    if (subject) {
      query += ' AND subject = ?';
      params.push(subject);
    }
    const { results } = await this.db.prepare(query).bind(...params).all();
    return (results || []).map((r: any) => this.mapProfile(r));
  }

  // --- Student Quiz Result Analytics ---

  async insertStudentQuizAnalytics(qa: StudentQuizAnalytics): Promise<void> {
    const query = `
      INSERT INTO student_quiz_analytics (
        id, student_id, quiz_id, attempt_id, accuracy, average_time_per_question,
        correct_percentage, wrong_percentage, skipped_percentage, speed, weak_chapters, weak_topics, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await this.db
      .prepare(query)
      .bind(
        qa.id,
        qa.studentId,
        qa.quizId ?? null,
        qa.attemptId ?? null,
        qa.accuracy,
        qa.averageTimePerQuestion,
        qa.correctPercentage,
        qa.wrongPercentage,
        qa.skippedPercentage,
        qa.speed,
        qa.weakChapters ? JSON.stringify(qa.weakChapters) : null,
        qa.weakTopics ? JSON.stringify(qa.weakTopics) : null,
        qa.createdAt,
      )
      .run();
  }

  async getStudentQuizAnalytics(studentId: string): Promise<StudentQuizAnalytics[]> {
    const { results } = await this.db
      .prepare('SELECT * FROM student_quiz_analytics WHERE student_id = ? ORDER BY created_at DESC')
      .bind(studentId)
      .all();
    return (results || []).map((r: any) => ({
      id: r.id,
      studentId: r.student_id,
      quizId: r.quiz_id,
      attemptId: r.attempt_id,
      accuracy: r.accuracy,
      averageTimePerQuestion: r.average_time_per_question,
      correctPercentage: r.correct_percentage,
      wrongPercentage: r.wrong_percentage,
      skippedPercentage: r.skipped_percentage,
      speed: r.speed,
      weakChapters: r.weak_chapters ? JSON.parse(r.weak_chapters) : [],
      weakTopics: r.weak_topics ? JSON.parse(r.weak_topics) : [],
      createdAt: r.created_at,
    }));
  }

  // --- Private Mapping Helpers ---

  private mapPaper(r: any): PyqPaper {
    return {
      id: r.id,
      university: r.university,
      exam: r.exam,
      course: r.course,
      branch: r.branch,
      semester: r.semester,
      subject: r.subject,
      subjectCode: r.subject_code,
      examType: r.exam_type,
      session: r.session,
      year: r.year,
      month: r.month,
      marks: r.marks,
      durationMinutes: r.duration_minutes,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  }

  private mapQuestion(r: any): PyqExtractedQuestion {
    return {
      id: r.id,
      paperId: r.paper_id,
      questionNumber: r.question_number,
      questionText: r.question_text,
      marks: r.marks,
      questionType: r.question_type,
      difficulty: r.difficulty,
      bloomTaxonomy: r.bloom_taxonomy,
      keywords: r.keywords ? JSON.parse(r.keywords) : [],
      chapter: r.chapter,
      unit: r.unit,
      topic: r.topic,
      subtopic: r.subtopic,
      isNumerical: r.is_numerical === 1,
      isTheory: r.is_theory === 1,
      diagramPresent: r.diagram_present === 1,
      repeatedFlag: r.repeated_flag === 1,
      expectedTimeSeconds: r.expected_time_seconds,
      questionEmbedding: r.question_embedding ? JSON.parse(r.question_embedding) : undefined,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  }

  private mapAnalytics(r: any): PyqAnalytics {
    return {
      id: r.id,
      subject: r.subject,
      exam: r.exam,
      repeatedConcepts: r.repeated_concepts ? JSON.parse(r.repeated_concepts) : [],
      frequentTopics: r.frequent_topics ? JSON.parse(r.frequent_topics) : [],
      importantDerivations: r.important_derivations ? JSON.parse(r.important_derivations) : [],
      importantNumericals: r.important_numericals ? JSON.parse(r.important_numericals) : [],
      mostRepeatedDefinitions: r.most_repeated_definitions ? JSON.parse(r.most_repeated_definitions) : [],
      chapterWeightage: r.chapter_weightage ? JSON.parse(r.chapter_weightage) : {},
      topicWeightage: r.topic_weightage ? JSON.parse(r.topic_weightage) : {},
      unitWeightage: r.unit_weightage ? JSON.parse(r.unit_weightage) : {},
      trendsOverYears: r.trends_over_years ? JSON.parse(r.trends_over_years) : {},
      patternChanges: r.pattern_changes,
      difficultyEvolution: r.difficulty_evolution ? JSON.parse(r.difficulty_evolution) : {},
      predictedImportantTopics: r.predicted_important_topics ? JSON.parse(r.predicted_important_topics) : [],
      predictedProbableQuestions: r.predicted_probable_questions ? JSON.parse(r.predicted_probable_questions) : [],
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  }

  private mapProfile(r: any): StudentKnowledgeProfile {
    return {
      id: r.id,
      studentId: r.student_id,
      subject: r.subject,
      chapter: r.chapter,
      topic: r.topic,
      masteryScore: r.mastery_score,
      confidenceScore: r.confidence_score,
      learningGapScore: r.learning_gap_score,
      forgettingProbability: r.forgetting_probability,
      lastReviewedAt: r.last_reviewed_at,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  }
}
