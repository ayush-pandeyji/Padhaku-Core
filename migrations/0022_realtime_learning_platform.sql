-- ===============================================================================
-- MIGRATION: 0022_realtime_learning_platform.sql
-- PURPOSE: Schema tables for Sprint 6 Real-Time Learning Platform & Engagement System
-- ===============================================================================

-- 1. Quiz Rooms Table
CREATE TABLE IF NOT EXISTS quiz_rooms (
    id TEXT PRIMARY KEY,
    room_code TEXT NOT NULL UNIQUE,
    host_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    quiz_id TEXT,
    status TEXT NOT NULL DEFAULT 'waiting', -- 'waiting', 'active', 'completed'
    current_question_index INTEGER DEFAULT 0,
    timer_seconds INTEGER DEFAULT 30,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_quiz_rooms_code ON quiz_rooms(room_code);

-- 2. Room Participants Table
CREATE TABLE IF NOT EXISTS room_participants (
    id TEXT PRIMARY KEY,
    room_id TEXT NOT NULL REFERENCES quiz_rooms(id) ON DELETE CASCADE,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    score INTEGER DEFAULT 0,
    rank INTEGER DEFAULT 0,
    joined_at TEXT NOT NULL,
    UNIQUE(room_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_room_parts_room ON room_participants(room_id);

-- 3. Student Gamification Profile (XP, Coins, Streaks, Titles)
CREATE TABLE IF NOT EXISTS student_gamification_profiles (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    xp INTEGER DEFAULT 0,
    coins INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    title TEXT DEFAULT 'Novice Scholar',
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_gamification_student ON student_gamification_profiles(student_id);

-- 4. Achievements Table
CREATE TABLE IF NOT EXISTS student_achievements (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    xp_reward INTEGER DEFAULT 0,
    unlocked_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_achievements_student ON student_achievements(student_id);

-- 5. Student Badges Table
CREATE TABLE IF NOT EXISTS student_badges (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    badge_name TEXT NOT NULL,
    icon TEXT,
    awarded_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_badges_student ON student_badges(student_id);

-- 6. Notifications Table
CREATE TABLE IF NOT EXISTS realtime_notifications (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    notification_type TEXT NOT NULL, -- 'study_reminder', 'achievement', 'streak', 'announcement'
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    is_read INTEGER DEFAULT 0,
    delivered_via TEXT NOT NULL, -- 'email', 'push', 'in-app'
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_realtime_notifications_student ON realtime_notifications(student_id);

-- 7. Weekly Reports Table
CREATE TABLE IF NOT EXISTS weekly_reports (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    week_start TEXT NOT NULL,
    hours_studied REAL DEFAULT 0.0,
    quiz_accuracy REAL DEFAULT 0.0,
    pyqs_solved INTEGER DEFAULT 0,
    weak_topics TEXT, -- JSON array
    strong_topics TEXT, -- JSON array
    goals_next_week TEXT, -- JSON array
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_weekly_reports_student ON weekly_reports(student_id);

-- 8. Leaderboards Table
CREATE TABLE IF NOT EXISTS engagement_leaderboards (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    scope TEXT NOT NULL, -- 'global', 'college', 'branch'
    rank INTEGER NOT NULL,
    score INTEGER NOT NULL,
    as_of_date TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_leaderboards_scope ON engagement_leaderboards(scope);

-- 9. Teacher Analytics Snapshots
CREATE TABLE IF NOT EXISTS teacher_class_analytics (
    id TEXT PRIMARY KEY,
    teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    class_id TEXT NOT NULL,
    average_attendance REAL DEFAULT 0.0,
    quiz_completion_rate REAL DEFAULT 0.0,
    average_performance REAL DEFAULT 0.0,
    weak_concepts TEXT, -- JSON array
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_teacher_class_analytics ON teacher_class_analytics(teacher_id);
