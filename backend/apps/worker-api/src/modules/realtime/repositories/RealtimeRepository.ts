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

  async createNotification(notif: Omit<RealtimeNotification, 'id' | 'createdAt' | 'isRead'>): Promise<RealtimeNotification> {
    const now = new Date().toISOString();
    const id = crypto.randomUUID();
    const query = `
      INSERT INTO realtime_notifications (id, student_id, notification_type, title, body, is_read, delivered_via, created_at)
      VALUES (?, ?, ?, ?, ?, 0, ?, ?)
    `;
    await this.db
      .prepare(query)
      .bind(id, notif.studentId, notif.notificationType, notif.title, notif.body, notif.deliveredVia, now)
      .run();

    return {
      id,
      ...notif,
      isRead: false,
      createdAt: now,
    };
  }

  async getNotifications(studentId: string): Promise<RealtimeNotification[]> {
    const { results } = await this.db
      .prepare('SELECT * FROM realtime_notifications WHERE student_id = ? ORDER BY created_at DESC')
      .bind(studentId)
      .all();
    return (results || []).map((r: any) => ({
      id: r.id,
      studentId: r.student_id,
      notificationType: r.notification_type,
      title: r.title,
      body: r.body,
      isRead: r.is_read === 1,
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
}
