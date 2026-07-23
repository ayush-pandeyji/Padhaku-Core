import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type {
  ActivityLogEntity,
  StudentDownloadEntity,
  StudentNotificationEntity,
} from '../types/student.types';

export class ActivityRepository extends BaseRepository<
  ActivityLogEntity,
  { studentId: string; actionType: string },
  Partial<ActivityLogEntity>
> {
  constructor(db: D1Database) {
    super(db, 'student_activity_logs');
  }

  // --- 1. Activity Audit Logs ---
  public async logActivity(
    studentId: string,
    actionType: ActivityLogEntity['actionType'],
    metadata?: Record<string, unknown>,
  ): Promise<ActivityLogEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const metaJson = metadata ? JSON.stringify(metadata) : null;

    try {
      await this.db
        .prepare(
          'INSERT INTO student_activity_logs (id, student_id, action_type, metadata, created_at) VALUES (?, ?, ?, ?, ?)',
        )
        .bind(id, studentId, actionType, metaJson, now)
        .run();

      return { id, studentId, actionType, metadata, createdAt: now };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed logging activity: ${error.message}`);
    }
  }

  public async getActivityTimeline(studentId: string, limit = 50): Promise<ActivityLogEntity[]> {
    try {
      const { results } = await this.db
        .prepare(
          'SELECT * FROM student_activity_logs WHERE student_id = ? ORDER BY created_at DESC LIMIT ?',
        )
        .bind(studentId, limit)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        studentId: row.student_id as string,
        actionType: row.action_type as ActivityLogEntity['actionType'],
        metadata: row.metadata ? JSON.parse(row.metadata as string) : null,
        createdAt: row.created_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching activity timeline: ${error.message}`);
    }
  }

  // --- 2. Student Notifications ---
  public async createNotification(data: {
    studentId: string;
    title: string;
    message: string;
    notificationType: StudentNotificationEntity['notificationType'];
  }): Promise<StudentNotificationEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          `INSERT INTO student_notifications (id, student_id, title, message, notification_type, is_read, created_at)
           VALUES (?, ?, ?, ?, ?, 0, ?)`,
        )
        .bind(id, data.studentId, data.title, data.message, data.notificationType, now)
        .run();

      return {
        id,
        studentId: data.studentId,
        title: data.title,
        message: data.message,
        notificationType: data.notificationType,
        isRead: false,
        createdAt: now,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed creating notification: ${error.message}`);
    }
  }

  public async listNotifications(studentId: string): Promise<StudentNotificationEntity[]> {
    try {
      const { results } = await this.db
        .prepare(
          'SELECT * FROM student_notifications WHERE student_id = ? ORDER BY created_at DESC',
        )
        .bind(studentId)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        studentId: row.student_id as string,
        title: row.title as string,
        message: row.message as string,
        notificationType: row.notification_type as StudentNotificationEntity['notificationType'],
        isRead: Number(row.is_read) === 1,
        createdAt: row.created_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed listing notifications: ${error.message}`);
    }
  }

  // --- 3. Downloads ---
  public async recordDownload(
    studentId: string,
    assetId: string,
    fileName: string,
    fileSize: number,
  ): Promise<StudentDownloadEntity> {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();

    try {
      await this.db
        .prepare(
          'INSERT INTO student_downloads (id, student_id, asset_id, file_name, file_size, downloaded_at) VALUES (?, ?, ?, ?, ?, ?)',
        )
        .bind(id, studentId, assetId, fileName, fileSize, now)
        .run();

      return { id, studentId, assetId, fileName, fileSize, downloadedAt: now };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed recording download: ${error.message}`);
    }
  }

  public async getDownloadHistory(studentId: string): Promise<StudentDownloadEntity[]> {
    try {
      const { results } = await this.db
        .prepare('SELECT * FROM student_downloads WHERE student_id = ? ORDER BY downloaded_at DESC')
        .bind(studentId)
        .all<Record<string, unknown>>();

      return (results || []).map((row) => ({
        id: row.id as string,
        studentId: row.student_id as string,
        assetId: row.asset_id as string,
        fileName: row.file_name as string,
        fileSize: Number(row.file_size || 0),
        downloadedAt: row.downloaded_at as string,
      }));
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching download history: ${error.message}`);
    }
  }
}
