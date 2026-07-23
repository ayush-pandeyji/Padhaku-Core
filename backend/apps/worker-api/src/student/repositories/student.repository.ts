import { BaseRepository } from '../../lib/db/base.repository';
import { DatabaseError } from '../../types/errors.types';
import type {
  GamificationEntity,
  StudentProfileEntity,
  StudentSettingsEntity,
} from '../types/student.types';

export class StudentRepository extends BaseRepository<
  StudentProfileEntity,
  { userId: string; phoneNumber?: string; bio?: string },
  Partial<StudentProfileEntity>
> {
  constructor(db: D1Database) {
    super(db, 'student_profiles');
  }

  public async getProfile(userId: string): Promise<StudentProfileEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM student_profiles WHERE user_id = ?')
        .bind(userId)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return this.mapRowToProfile(row);
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching student profile '${userId}': ${error.message}`);
    }
  }

  public async saveProfile(
    userId: string,
    data: Partial<StudentProfileEntity>,
  ): Promise<StudentProfileEntity> {
    const now = new Date().toISOString();
    const existing = await this.getProfile(userId);

    const languagesJson = data.languages
      ? JSON.stringify(data.languages)
      : existing?.languages
        ? JSON.stringify(existing.languages)
        : null;
    const emergencyJson = data.emergencyContact
      ? JSON.stringify(data.emergencyContact)
      : existing?.emergencyContact
        ? JSON.stringify(existing.emergencyContact)
        : null;
    const socialJson = data.socialLinks
      ? JSON.stringify(data.socialLinks)
      : existing?.socialLinks
        ? JSON.stringify(existing.socialLinks)
        : null;

    try {
      await this.db
        .prepare(
          `INSERT INTO student_profiles
           (user_id, phone_number, avatar_asset_id, bio, languages, preferred_theme, emergency_contact, social_links, profile_completion_percentage, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(user_id) DO UPDATE SET
             phone_number = COALESCE(excluded.phone_number, student_profiles.phone_number),
             avatar_asset_id = COALESCE(excluded.avatar_asset_id, student_profiles.avatar_asset_id),
             bio = COALESCE(excluded.bio, student_profiles.bio),
             languages = COALESCE(excluded.languages, student_profiles.languages),
             preferred_theme = COALESCE(excluded.preferred_theme, student_profiles.preferred_theme),
             emergency_contact = COALESCE(excluded.emergency_contact, student_profiles.emergency_contact),
             social_links = COALESCE(excluded.social_links, student_profiles.social_links),
             profile_completion_percentage = COALESCE(excluded.profile_completion_percentage, student_profiles.profile_completion_percentage),
             updated_at = excluded.updated_at`,
        )
        .bind(
          userId,
          data.phoneNumber || null,
          data.avatarAssetId || null,
          data.bio || null,
          languagesJson,
          data.preferredTheme || 'light',
          emergencyJson,
          socialJson,
          data.profileCompletionPercentage ?? 50,
          now,
          now,
        )
        .run();

      const saved = await this.getProfile(userId);
      return saved!;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed saving student profile: ${error.message}`);
    }
  }

  public async getGamification(userId: string): Promise<GamificationEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM student_gamification WHERE student_id = ?')
        .bind(userId)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return {
        studentId: row.student_id as string,
        xpPoints: Number(row.xp_points || 0),
        coins: Number(row.coins || 0),
        level: Number(row.level || 1),
        streakCount: Number(row.streak_count || 0),
        lastActiveDate: (row.last_active_date as string) || null,
        badges: row.badges ? JSON.parse(row.badges as string) : [],
        achievements: row.achievements ? JSON.parse(row.achievements as string) : [],
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching gamification state: ${error.message}`);
    }
  }

  public async saveGamification(
    userId: string,
    data: Partial<GamificationEntity>,
  ): Promise<GamificationEntity> {
    const now = new Date().toISOString();
    const badgesJson = data.badges ? JSON.stringify(data.badges) : null;
    const achievementsJson = data.achievements ? JSON.stringify(data.achievements) : null;

    try {
      await this.db
        .prepare(
          `INSERT INTO student_gamification
           (student_id, xp_points, coins, level, streak_count, last_active_date, badges, achievements, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(student_id) DO UPDATE SET
             xp_points = COALESCE(excluded.xp_points, student_gamification.xp_points),
             coins = COALESCE(excluded.coins, student_gamification.coins),
             level = COALESCE(excluded.level, student_gamification.level),
             streak_count = COALESCE(excluded.streak_count, student_gamification.streak_count),
             last_active_date = COALESCE(excluded.last_active_date, student_gamification.last_active_date),
             badges = COALESCE(excluded.badges, student_gamification.badges),
             achievements = COALESCE(excluded.achievements, student_gamification.achievements),
             updated_at = excluded.updated_at`,
        )
        .bind(
          userId,
          data.xpPoints ?? 0,
          data.coins ?? 0,
          data.level ?? 1,
          data.streakCount ?? 0,
          data.lastActiveDate || null,
          badgesJson,
          achievementsJson,
          now,
          now,
        )
        .run();

      return (await this.getGamification(userId))!;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed saving gamification state: ${error.message}`);
    }
  }

  public async getSettings(userId: string): Promise<StudentSettingsEntity | null> {
    try {
      const row = await this.db
        .prepare('SELECT * FROM student_settings WHERE student_id = ?')
        .bind(userId)
        .first<Record<string, unknown>>();

      if (!row) return null;
      return {
        studentId: row.student_id as string,
        theme: row.theme as string,
        language: row.language as string,
        notificationEmail: Number(row.notification_email) === 1,
        notificationPush: Number(row.notification_push) === 1,
        privacyShowRank: Number(row.privacy_show_rank) === 1,
        createdAt: row.created_at as string,
        updatedAt: row.updated_at as string,
      };
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed fetching student settings: ${error.message}`);
    }
  }

  public async saveSettings(
    userId: string,
    data: Partial<StudentSettingsEntity>,
  ): Promise<StudentSettingsEntity> {
    const now = new Date().toISOString();
    try {
      await this.db
        .prepare(
          `INSERT INTO student_settings
           (student_id, theme, language, notification_email, notification_push, privacy_show_rank, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT(student_id) DO UPDATE SET
             theme = COALESCE(excluded.theme, student_settings.theme),
             language = COALESCE(excluded.language, student_settings.language),
             notification_email = COALESCE(excluded.notification_email, student_settings.notification_email),
             notification_push = COALESCE(excluded.notification_push, student_settings.notification_push),
             privacy_show_rank = COALESCE(excluded.privacy_show_rank, student_settings.privacy_show_rank),
             updated_at = excluded.updated_at`,
        )
        .bind(
          userId,
          data.theme || 'system',
          data.language || 'en',
          data.notificationEmail === false ? 0 : 1,
          data.notificationPush === false ? 0 : 1,
          data.privacyShowRank === false ? 0 : 1,
          now,
          now,
        )
        .run();

      return (await this.getSettings(userId))!;
    } catch (err) {
      const error = err as Error;
      throw new DatabaseError(`Failed saving student settings: ${error.message}`);
    }
  }

  private mapRowToProfile(row: Record<string, unknown>): StudentProfileEntity {
    return {
      id: row.user_id as string,
      userId: row.user_id as string,
      phoneNumber: (row.phone_number as string) || null,
      avatarAssetId: (row.avatar_asset_id as string) || null,
      bio: (row.bio as string) || null,
      languages: row.languages ? JSON.parse(row.languages as string) : [],
      preferredTheme: (row.preferred_theme as string) || 'light',
      emergencyContact: row.emergency_contact ? JSON.parse(row.emergency_contact as string) : null,
      socialLinks: row.social_links ? JSON.parse(row.social_links as string) : null,
      profileCompletionPercentage: Number(row.profile_completion_percentage || 50),
      createdAt: row.created_at as string,
      updatedAt: row.updated_at as string,
    };
  }
}
