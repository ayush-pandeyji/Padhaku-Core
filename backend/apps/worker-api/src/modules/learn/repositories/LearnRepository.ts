// src/modules/learn/repositories/LearnRepository.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type {
  StudentAiMemory,
  StudentLearningProfile,
  StudentLearningGoal,
  StudentStudyPlan,
  StudentRecommendation,
  StudentDoubt,
  StudentChatMessage,
  StudentLearningGap,
  StudentMasteryScore,
  StudentAiSession,
  StudentAiFeedback,
} from '../types/learn.types';

export class LearnRepository {
  constructor(
    private readonly logger: LoggerService,
    private readonly db: any, // Cloudflare D1 Database binding
  ) {}

  // --- AI Memory ---

  async setMemory(studentId: string, key: string, value: string, category = 'preference'): Promise<void> {
    const now = new Date().toISOString();
    const query = `
      INSERT INTO student_ai_memory (id, student_id, memory_key, memory_value, category, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(student_id, memory_key) DO UPDATE SET
        memory_value = excluded.memory_value,
        category = excluded.category,
        updated_at = excluded.updated_at
    `;
    await this.db.prepare(query).bind(crypto.randomUUID(), studentId, key, value, category, now, now).run();
  }

  async getMemory(studentId: string): Promise<StudentAiMemory[]> {
    const { results } = await this.db
      .prepare('SELECT * FROM student_ai_memory WHERE student_id = ?')
      .bind(studentId)
      .all();
    return (results || []).map((r: any) => ({
      id: r.id,
      studentId: r.student_id,
      memoryKey: r.memory_key,
      memoryValue: r.memory_value,
      category: r.category,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  async resetMemory(studentId: string): Promise<void> {
    await this.db.prepare('DELETE FROM student_ai_memory WHERE student_id = ?').bind(studentId).run();
  }

  // --- Learning Profile ---

  async upsertLearningProfile(lp: Omit<StudentLearningProfile, 'id' | 'createdAt' | 'updatedAt'>): Promise<StudentLearningProfile> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO student_learning_profiles (
        id, student_id, preferred_explanation_style, preferred_language,
        average_attention_span_minutes, daily_study_duration_minutes, difficulty_preference, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(student_id) DO UPDATE SET
        preferred_explanation_style = excluded.preferred_explanation_style,
        preferred_language = excluded.preferred_language,
        average_attention_span_minutes = excluded.average_attention_span_minutes,
        daily_study_duration_minutes = excluded.daily_study_duration_minutes,
        difficulty_preference = excluded.difficulty_preference,
        updated_at = excluded.updated_at
    `;
    await this.db
      .prepare(query)
      .bind(id, lp.studentId, lp.preferredExplanationStyle, lp.preferredLanguage, lp.averageAttentionSpanMinutes, lp.dailyStudyDurationMinutes, lp.difficultyPreference, now, now)
      .run();

    return {
      id,
      ...lp,
      createdAt: now,
      updatedAt: now,
    };
  }

  async getLearningProfile(studentId: string): Promise<StudentLearningProfile | null> {
    const res = await this.db.prepare('SELECT * FROM student_learning_profiles WHERE student_id = ?').bind(studentId).first();
    if (!res) return null;
    return {
      id: res.id,
      studentId: res.student_id,
      preferredExplanationStyle: res.preferred_explanation_style,
      preferredLanguage: res.preferred_language,
      averageAttentionSpanMinutes: res.average_attention_span_minutes,
      dailyStudyDurationMinutes: res.daily_study_duration_minutes,
      difficultyPreference: res.difficulty_preference,
      createdAt: res.created_at,
      updatedAt: res.updated_at,
    };
  }

  // --- Learning Goals ---

  async createLearningGoal(goal: Omit<StudentLearningGoal, 'id' | 'createdAt' | 'updatedAt' | 'isCompleted'>): Promise<StudentLearningGoal> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO student_learning_goals (id, student_id, title, target_exam, target_date, is_completed, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, 0, ?, ?)
    `;
    await this.db.prepare(query).bind(id, goal.studentId, goal.title, goal.targetExam ?? null, goal.targetDate ?? null, now, now).run();
    return {
      id,
      ...goal,
      isCompleted: false,
      createdAt: now,
      updatedAt: now,
    };
  }

  async getLearningGoals(studentId: string): Promise<StudentLearningGoal[]> {
    const { results } = await this.db
      .prepare('SELECT * FROM student_learning_goals WHERE student_id = ? ORDER BY created_at DESC')
      .bind(studentId)
      .all();
    return (results || []).map((r: any) => ({
      id: r.id,
      studentId: r.student_id,
      title: r.title,
      targetExam: r.target_exam,
      targetDate: r.target_date,
      isCompleted: r.is_completed === 1,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  // --- Study Plans ---

  async upsertStudyPlan(plan: Omit<StudentStudyPlan, 'id' | 'createdAt' | 'updatedAt'>): Promise<StudentStudyPlan> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO student_study_plans (
        id, student_id, plan_type, daily_tasks, weekly_goals, status, missed_days_count, last_rebalanced_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await this.db
      .prepare(query)
      .bind(
        id,
        plan.studentId,
        plan.planType,
        JSON.stringify(plan.dailyTasks),
        JSON.stringify(plan.weeklyGoals),
        plan.status,
        plan.missedDaysCount,
        plan.lastRebalancedAt ?? null,
        now,
        now,
      )
      .run();

    return {
      id,
      ...plan,
      createdAt: now,
      updatedAt: now,
    };
  }

  async getActiveStudyPlan(studentId: string): Promise<StudentStudyPlan | null> {
    const res = await this.db
      .prepare('SELECT * FROM student_study_plans WHERE student_id = ? AND status = "active" ORDER BY created_at DESC')
      .bind(studentId)
      .first();
    if (!res) return null;
    return {
      id: res.id,
      studentId: res.student_id,
      planType: res.plan_type,
      dailyTasks: res.daily_tasks ? JSON.parse(res.daily_tasks) : [],
      weeklyGoals: res.weekly_goals ? JSON.parse(res.weekly_goals) : [],
      status: res.status,
      missedDaysCount: res.missed_days_count,
      lastRebalancedAt: res.last_rebalanced_at,
      createdAt: res.created_at,
      updatedAt: res.updated_at,
    };
  }

  // --- Recommendations ---

  async createRecommendation(rec: Omit<StudentRecommendation, 'id' | 'createdAt' | 'isResolved'>): Promise<StudentRecommendation> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO student_recommendations (id, student_id, recommendation_type, item_id, title, reasoning, confidence_score, is_resolved, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?)
    `;
    await this.db.prepare(query).bind(id, rec.studentId, rec.recommendationType, rec.itemId, rec.title, rec.reasoning ?? null, rec.confidenceScore, now).run();
    return {
      id,
      ...rec,
      isResolved: false,
      createdAt: now,
    };
  }

  async getRecommendations(studentId: string): Promise<StudentRecommendation[]> {
    const { results } = await this.db
      .prepare('SELECT * FROM student_recommendations WHERE student_id = ? AND is_resolved = 0')
      .bind(studentId)
      .all();
    return (results || []).map((r: any) => ({
      id: r.id,
      studentId: r.student_id,
      recommendationType: r.recommendation_type,
      itemId: r.item_id,
      title: r.title,
      reasoning: r.reasoning,
      confidenceScore: r.confidence_score,
      isResolved: r.is_resolved === 1,
      createdAt: r.created_at,
    }));
  }

  // --- Doubt solver ---

  async createDoubt(doubt: Omit<StudentDoubt, 'id' | 'createdAt'>): Promise<StudentDoubt> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO student_doubt_history (id, student_id, subject, doubt_query, image_url, resolved_explanation, practice_questions, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await this.db
      .prepare(query)
      .bind(
        id,
        doubt.studentId,
        doubt.subject ?? null,
        doubt.doubtQuery,
        doubt.imageUrl ?? null,
        doubt.resolvedExplanation ?? null,
        doubt.practiceQuestions ? JSON.stringify(doubt.practiceQuestions) : null,
        now,
      )
      .run();
    return {
      id,
      ...doubt,
      createdAt: now,
    };
  }

  async getDoubts(studentId: string): Promise<StudentDoubt[]> {
    const { results } = await this.db
      .prepare('SELECT * FROM student_doubt_history WHERE student_id = ? ORDER BY created_at DESC')
      .bind(studentId)
      .all();
    return (results || []).map((r: any) => ({
      id: r.id,
      studentId: r.student_id,
      subject: r.subject,
      doubtQuery: r.doubt_query,
      imageUrl: r.image_url,
      resolvedExplanation: r.resolved_explanation,
      practiceQuestions: r.practice_questions ? JSON.parse(r.practice_questions) : undefined,
      createdAt: r.created_at,
    }));
  }

  // --- Chat History ---

  async createChatMessage(msg: Omit<StudentChatMessage, 'id' | 'createdAt'>): Promise<StudentChatMessage> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO student_chat_history (id, session_id, student_id, sender, message_text, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    await this.db.prepare(query).bind(id, msg.sessionId, msg.studentId, msg.sender, msg.messageText, now).run();
    return {
      id,
      ...msg,
      createdAt: now,
    };
  }

  async getChatHistory(sessionId: string): Promise<StudentChatMessage[]> {
    const { results } = await this.db
      .prepare('SELECT * FROM student_chat_history WHERE session_id = ? ORDER BY created_at ASC')
      .bind(sessionId)
      .all();
    return (results || []).map((r: any) => ({
      id: r.id,
      sessionId: r.session_id,
      studentId: r.student_id,
      sender: r.sender,
      messageText: r.message_text,
      createdAt: r.created_at,
    }));
  }

  // --- Learning Gaps ---

  async upsertLearningGap(gap: Omit<StudentLearningGap, 'id' | 'createdAt' | 'updatedAt'>): Promise<StudentLearningGap> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO student_learning_gaps (
        id, student_id, subject, weak_chapters, weak_concepts, weak_formulas,
        weak_numerical_skills, weak_theory_skills, passing_probability, distinction_probability, forgetting_probability, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(student_id, subject) DO UPDATE SET
        weak_chapters = excluded.weak_chapters,
        weak_concepts = excluded.weak_concepts,
        weak_formulas = excluded.weak_formulas,
        weak_numerical_skills = excluded.weak_numerical_skills,
        weak_theory_skills = excluded.weak_theory_skills,
        passing_probability = excluded.passing_probability,
        distinction_probability = excluded.distinction_probability,
        forgetting_probability = excluded.forgetting_probability,
        updated_at = excluded.updated_at
    `;
    await this.db
      .prepare(query)
      .bind(
        id,
        gap.studentId,
        gap.subject,
        JSON.stringify(gap.weakChapters),
        JSON.stringify(gap.weakConcepts),
        JSON.stringify(gap.weakFormulas),
        gap.weakNumericalSkills,
        gap.weakTheorySkills,
        gap.passingProbability,
        gap.distinctionProbability,
        gap.forgettingProbability,
        now,
        now,
      )
      .run();

    return {
      id,
      ...gap,
      createdAt: now,
      updatedAt: now,
    };
  }

  async getLearningGap(studentId: string, subject: string): Promise<StudentLearningGap | null> {
    const res = await this.db
      .prepare('SELECT * FROM student_learning_gaps WHERE student_id = ? AND subject = ?')
      .bind(studentId, subject)
      .first();
    if (!res) return null;
    return {
      id: res.id,
      studentId: res.student_id,
      subject: res.subject,
      weakChapters: JSON.parse(res.weak_chapters || '[]'),
      weakConcepts: JSON.parse(res.weak_concepts || '[]'),
      weakFormulas: JSON.parse(res.weak_formulas || '[]'),
      weakNumericalSkills: res.weak_numerical_skills,
      weakTheorySkills: res.weak_theory_skills,
      passingProbability: res.passing_probability,
      distinctionProbability: res.distinction_probability,
      forgettingProbability: res.forgetting_probability,
      createdAt: res.created_at,
      updatedAt: res.updated_at,
    };
  }

  // --- Mastery Scores ---

  async upsertMasteryScore(score: Omit<StudentMasteryScore, 'id' | 'createdAt' | 'updatedAt'>): Promise<StudentMasteryScore> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO student_mastery_scores (id, student_id, subject, chapter, mastery_score, confidence_score, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(student_id, subject, chapter) DO UPDATE SET
        mastery_score = excluded.mastery_score,
        confidence_score = excluded.confidence_score,
        updated_at = excluded.updated_at
    `;
    await this.db
      .prepare(query)
      .bind(id, score.studentId, score.subject, score.chapter, score.masteryScore, score.confidenceScore, now, now)
      .run();

    return {
      id,
      ...score,
      createdAt: now,
      updatedAt: now,
    };
  }

  async getMasteryScores(studentId: string, subject?: string): Promise<StudentMasteryScore[]> {
    let query = 'SELECT * FROM student_mastery_scores WHERE student_id = ?';
    const params = [studentId];
    if (subject) {
      query += ' AND subject = ?';
      params.push(subject);
    }
    const { results } = await this.db.prepare(query).bind(...params).all();
    return (results || []).map((r: any) => ({
      id: r.id,
      studentId: r.student_id,
      subject: r.subject,
      chapter: r.chapter,
      masteryScore: r.mastery_score,
      confidenceScore: r.confidence_score,
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    }));
  }

  // --- Revision History ---

  async recordRevision(studentId: string, subject: string, revisionType: string): Promise<void> {
    const query = `
      INSERT INTO student_revision_history (id, student_id, subject, revision_type, completed_at)
      VALUES (?, ?, ?, ?, ?)
    `;
    await this.db.prepare(query).bind(crypto.randomUUID(), studentId, subject, revisionType, new Date().toISOString()).run();
  }

  async getRevisionCount(studentId: string, subject: string, type: string): Promise<number> {
    const res = await this.db
      .prepare('SELECT COUNT(*) as count FROM student_revision_history WHERE student_id = ? AND subject = ? AND revision_type = ?')
      .bind(studentId, subject, type)
      .first();
    return res ? res.count : 0;
  }

  // --- AI Sessions ---

  async createAiSession(studentId: string, subject?: string): Promise<StudentAiSession> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO student_ai_sessions (id, student_id, subject, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?)
    `;
    await this.db.prepare(query).bind(id, studentId, subject ?? null, now, now).run();
    return {
      id,
      studentId,
      subject,
      createdAt: now,
      updatedAt: now,
    };
  }

  async getAiSession(sessionId: string): Promise<StudentAiSession | null> {
    const res = await this.db.prepare('SELECT * FROM student_ai_sessions WHERE id = ?').bind(sessionId).first();
    if (!res) return null;
    return {
      id: res.id,
      studentId: res.student_id,
      subject: res.subject,
      createdAt: res.created_at,
      updatedAt: res.updated_at,
    };
  }

  // --- AI Feedback ---

  async createAiFeedback(feedback: Omit<StudentAiFeedback, 'id' | 'createdAt'>): Promise<StudentAiFeedback> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO student_ai_feedback (id, student_id, target_type, target_id, rating, comment, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    await this.db.prepare(query).bind(id, feedback.studentId, feedback.targetType, feedback.targetId, feedback.rating, feedback.comment ?? null, now).run();
    return {
      id,
      ...feedback,
      createdAt: now,
    };
  }
}
