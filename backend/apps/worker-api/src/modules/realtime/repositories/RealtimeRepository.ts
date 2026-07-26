// src/modules/realtime/repositories/RealtimeRepository.ts

import type { LoggerService } from '../../../lib/logger/logger.service';
import type {
  QuizRoom,
  RoomParticipant,
  StudentGamificationProfile,
  StudentAchievement,
  StudentBadge,
  RealtimeNotification,
  WeeklyReport,
  EngagementLeaderboard,
  TeacherClassAnalytics,
} from '../types/realtime.types';

export class RealtimeRepository {
  constructor(
    private readonly logger: LoggerService,
    private readonly db: any, // Cloudflare D1 Database
  ) {}

  // --- Quiz Rooms ---

  async createRoom(room: Omit<QuizRoom, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'currentQuestionIndex'>): Promise<QuizRoom> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO quiz_rooms (id, room_code, host_id, quiz_id, status, current_question_index, timer_seconds, created_at, updated_at)
      VALUES (?, ?, ?, ?, 'waiting', 0, ?, ?, ?)
    `;
    await this.db
      .prepare(query)
      .bind(id, room.roomCode, room.hostId, room.quizId ?? null, room.timerSeconds, now, now)
      .run();

    return {
      id,
      roomCode: room.roomCode,
      hostId: room.hostId,
      quizId: room.quizId,
      status: 'waiting',
      currentQuestionIndex: 0,
      timerSeconds: room.timerSeconds,
      createdAt: now,
      updatedAt: now,
    };
  }

  async getRoomByCode(code: string): Promise<QuizRoom | null> {
    const res = await this.db.prepare('SELECT * FROM quiz_rooms WHERE room_code = ?').bind(code).first();
    if (!res) return null;
    return {
      id: res.id,
      roomCode: res.room_code,
      hostId: res.host_id,
      quizId: res.quiz_id,
      status: res.status,
      currentQuestionIndex: res.current_question_index,
      timerSeconds: res.timer_seconds,
      createdAt: res.created_at,
      updatedAt: res.updated_at,
    };
  }

  async updateRoomStatus(id: string, status: QuizRoom['status']): Promise<void> {
    await this.db
      .prepare('UPDATE quiz_rooms SET status = ?, updated_at = ? WHERE id = ?')
      .bind(status, new Date().toISOString(), id)
      .run();
  }

  // --- Room Participants ---

  async addParticipant(roomId: string, studentId: string): Promise<RoomParticipant> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO room_participants (id, room_id, student_id, score, rank, joined_at)
      VALUES (?, ?, ?, 0, 1, ?)
      ON CONFLICT(room_id, student_id) DO UPDATE SET joined_at = excluded.joined_at
    `;
    await this.db.prepare(query).bind(id, roomId, studentId, now).run();
    return {
      id,
      roomId,
      studentId,
      score: 0,
      rank: 1,
      joinedAt: now,
    };
  }

  async getParticipants(roomId: string): Promise<RoomParticipant[]> {
    const { results } = await this.db
      .prepare('SELECT * FROM room_participants WHERE room_id = ? ORDER BY score DESC')
      .bind(roomId)
      .all();
    return (results || []).map((r: any) => ({
      id: r.id,
      roomId: r.room_id,
      studentId: r.student_id,
      score: r.score,
      rank: r.rank,
      joinedAt: r.joined_at,
    }));
  }

  async updateParticipantScore(roomId: string, studentId: string, additionalScore: number): Promise<void> {
    const query = `
      UPDATE room_participants
      SET score = score + ?
      WHERE room_id = ? AND student_id = ?
    `;
    await this.db.prepare(query).bind(additionalScore, roomId, studentId).run();
  }

  // --- Gamification ---

  async getGamificationProfile(studentId: string): Promise<StudentGamificationProfile | null> {
    const res = await this.db.prepare('SELECT * FROM student_gamification_profiles WHERE student_id = ?').bind(studentId).first();
    if (!res) return null;
    return {
      id: res.id,
      studentId: res.student_id,
      xp: res.xp,
      coins: res.coins,
      level: res.level,
      currentStreak: res.current_streak,
      longestStreak: res.longest_streak,
      title: res.title,
      updatedAt: res.updated_at,
    };
  }

  async upsertGamificationProfile(profile: Omit<StudentGamificationProfile, 'id' | 'updatedAt'>): Promise<StudentGamificationProfile> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO student_gamification_profiles (id, student_id, xp, coins, level, current_streak, longest_streak, title, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(student_id) DO UPDATE SET
        xp = excluded.xp,
        coins = excluded.coins,
        level = excluded.level,
        current_streak = excluded.current_streak,
        longest_streak = excluded.longest_streak,
        title = excluded.title,
        updated_at = excluded.updated_at
    `;
    await this.db
      .prepare(query)
      .bind(id, profile.studentId, profile.xp, profile.coins, profile.level, profile.currentStreak, profile.longestStreak, profile.title, now)
      .run();

    return {
      id,
      ...profile,
      updatedAt: now,
    };
  }

  async unlockAchievement(studentId: string, title: string, description: string, xpReward: number): Promise<StudentAchievement> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO student_achievements (id, student_id, title, description, xp_reward, unlocked_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    await this.db.prepare(query).bind(id, studentId, title, description, xpReward, now).run();
    return {
      id,
      studentId,
      title,
      description,
      xpReward,
      unlockedAt: now,
    };
  }

  async awardBadge(studentId: string, badgeName: string, icon: string): Promise<StudentBadge> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO student_badges (id, student_id, badge_name, icon, awarded_at)
      VALUES (?, ?, ?, ?, ?)
    `;
    await this.db.prepare(query).bind(id, studentId, badgeName, icon, now).run();
    return {
      id,
      studentId,
      badgeName,
      icon,
      awardedAt: now,
    };
  }

  // --- Notifications ---

  async createNotification(notif: Omit<RealtimeNotification, 'id' | 'createdAt' | 'isRead' | 'archived'>): Promise<RealtimeNotification> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO notifications (id, student_id, notification_type, title, body, is_read, archived, delivered_via, created_at)
      VALUES (?, ?, ?, ?, ?, 0, 0, ?, ?)
    `;
    await this.db
      .prepare(query)
      .bind(id, notif.studentId, notif.notificationType, notif.title, notif.body, notif.deliveredVia, now)
      .run();

    return {
      id,
      ...notif,
      isRead: false,
      archived: false,
      createdAt: now,
    };
  }

  async getNotifications(studentId: string): Promise<RealtimeNotification[]> {
    const { results } = await this.db
      .prepare('SELECT * FROM notifications WHERE student_id = ? ORDER BY created_at DESC')
      .bind(studentId)
      .all();
    return (results || []).map((r: any) => ({
      id: r.id,
      studentId: r.student_id,
      notificationType: r.notification_type,
      title: r.title,
      body: r.body,
      isRead: r.is_read === 1,
      archived: r.archived === 1,
      deliveredVia: r.delivered_via,
      createdAt: r.created_at,
    }));
  }

  // --- Weekly Reports ---

  async upsertWeeklyReport(report: Omit<WeeklyReport, 'id' | 'createdAt'>): Promise<WeeklyReport> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO weekly_reports (id, student_id, week_start, hours_studied, quiz_accuracy, pyqs_solved, weak_topics, strong_topics, goals_next_week, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await this.db
      .prepare(query)
      .bind(
        id,
        report.studentId,
        report.weekStart,
        report.hoursStudied,
        report.quizAccuracy,
        report.pyqsSolved,
        JSON.stringify(report.weakTopics),
        JSON.stringify(report.strongTopics),
        JSON.stringify(report.goalsNextWeek),
        now,
      )
      .run();

    return {
      id,
      ...report,
      createdAt: now,
    };
  }

  // --- Teacher Class Analytics ---

  async upsertClassAnalytics(analytics: Omit<TeacherClassAnalytics, 'id' | 'updatedAt'>): Promise<TeacherClassAnalytics> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO teacher_class_analytics (id, teacher_id, class_id, average_attendance, quiz_completion_rate, average_performance, weak_concepts, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await this.db
      .prepare(query)
      .bind(
        id,
        analytics.teacherId,
        analytics.classId,
        analytics.averageAttendance,
        analytics.quizCompletionRate,
        analytics.averagePerformance,
        JSON.stringify(analytics.weakConcepts),
        now,
      )
      .run();

    return {
      id,
      ...analytics,
      updatedAt: now,
    };
  }

  // --- NEW PRODUCTION METHODS ---

  async createNotificationPreference(studentId: string, type: string, priority = 'medium', digest = 0): Promise<void> {
    const query = `
      INSERT INTO notification_preferences (id, student_id, notification_type, priority, digest_mode, is_muted)
      VALUES (?, ?, ?, ?, ?, 0)
      ON CONFLICT(student_id, notification_type) DO UPDATE SET
        priority = excluded.priority,
        digest_mode = excluded.digest_mode
    `;
    await this.db.prepare(query).bind(crypto.randomUUID(), studentId, type, priority, digest).run();
  }

  async getNotificationPreferences(studentId: string): Promise<any[]> {
    const { results } = await this.db
      .prepare('SELECT * FROM notification_preferences WHERE student_id = ?')
      .bind(studentId)
      .all();
    return results || [];
  }

  async logEmail(studentId: string | null, type: string, recipient: string, status = 'queued'): Promise<string> {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO email_logs (id, student_id, email_type, recipient, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    await this.db.prepare(query).bind(id, studentId, type, recipient, status, new Date().toISOString()).run();
    return id;
  }

  async logAnalyticsEvent(studentId: string | null, type: string, category: string, textVal?: string, numVal?: number): Promise<void> {
    const query = `
      INSERT INTO analytics_events (id, student_id, event_type, category, value_text, value_numeric, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    await this.db.prepare(query).bind(crypto.randomUUID(), studentId, type, category, textVal ?? null, numVal ?? null, new Date().toISOString()).run();
  }

  async aggregateDaily(dayDate: string, studyHours: number, activeUsers: number, aiReqs: number, errors: number): Promise<void> {
    const query = `
      INSERT INTO analytics_daily (id, day_date, study_hours, active_users_count, ai_requests_count, error_count)
      VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(day_date) DO UPDATE SET
        study_hours = excluded.study_hours,
        active_users_count = excluded.active_users_count,
        ai_requests_count = excluded.ai_requests_count,
        error_count = excluded.error_count
    `;
    await this.db.prepare(query).bind(crypto.randomUUID(), dayDate, studyHours, activeUsers, aiReqs, errors).run();
  }

  async logWorkerEvent(log: any): Promise<void> {
    const query = `
      INSERT INTO worker_logs (
        id, request_id, user_id, log_level, worker_name, module_name,
        latency_ms, status_code, ip, country, ai_provider, prompt_tokens, completion_tokens, cache_hit_ratio, message, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    await this.db
      .prepare(query)
      .bind(
        crypto.randomUUID(),
        log.requestId ?? null,
        log.userId ?? null,
        log.logLevel,
        log.workerName,
        log.moduleName,
        log.latencyMs ?? 0,
        log.statusCode ?? null,
        log.ip ?? null,
        log.country ?? null,
        log.aiProvider ?? null,
        log.promptTokens ?? 0,
        log.completionTokens ?? 0,
        log.cacheHitRatio ?? 0.0,
        log.message,
        new Date().toISOString(),
      )
      .run();
  }

  async logErrorEvent(err: any): Promise<void> {
    const query = `
      INSERT INTO error_logs (id, request_id, user_id, error_type, message, stack_trace, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    await this.db
      .prepare(query)
      .bind(crypto.randomUUID(), err.requestId ?? null, err.userId ?? null, err.errorType, err.message, err.stackTrace ?? null, new Date().toISOString())
      .run();
  }

  async recordHealth(component: string, status: string, latency: number, errMsg?: string): Promise<void> {
    const query = `
      INSERT INTO health_snapshots (id, component_name, status, latency_ms, error_message, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    await this.db.prepare(query).bind(crypto.randomUUID(), component, status, latency, errMsg ?? null, new Date().toISOString()).run();
  }

  async raiseAlert(level: string, message: string): Promise<void> {
    const query = `
      INSERT INTO system_alerts (id, alert_level, message, resolved, created_at)
      VALUES (?, ?, ?, 0, ?)
    `;
    await this.db.prepare(query).bind(crypto.randomUUID(), level, message, new Date().toISOString()).run();
  }

  async createStream(studentId: string, type: string): Promise<string> {
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO stream_sessions (id, student_id, session_type, token_count, created_at)
      VALUES (?, ?, ?, 0, ?)
    `;
    await this.db.prepare(query).bind(id, studentId, type, new Date().toISOString()).run();
    return id;
  }
}
