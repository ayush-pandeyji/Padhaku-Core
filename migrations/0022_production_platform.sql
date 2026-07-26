-- ===============================================================================
-- MIGRATION: 0022_production_platform.sql
-- PURPOSE: Schema tables for Sprint 6 Production Platform
-- ===============================================================================

-- --- RETAINED FROM SPRINT 5/6 MULTIPLAYER & GAMIFICATION ---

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

-- 6. Teacher Class Analytics Snapshots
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


-- --- NEW PRODUCTION PLATFORM SCHEMAS ---

-- 7. Production Notifications Table
CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    notification_type TEXT NOT NULL, -- 'study_reminder', 'revision_reminder', 'achievement', etc.
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    is_read INTEGER DEFAULT 0,
    archived INTEGER DEFAULT 0,
    delivered_via TEXT NOT NULL, -- 'email', 'push', 'in-app', 'whatsapp'
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_notifications_student ON notifications(student_id);

-- 8. Notification Preferences Table
CREATE TABLE IF NOT EXISTS notification_preferences (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    notification_type TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'medium', -- 'low', 'medium', 'high'
    digest_mode INTEGER DEFAULT 0, -- 0 = instant, 1 = digest
    is_muted INTEGER DEFAULT 0,
    UNIQUE(student_id, notification_type)
);

CREATE INDEX IF NOT EXISTS idx_notif_pref_student ON notification_preferences(student_id);

-- 9. Email Logs Table
CREATE TABLE IF NOT EXISTS email_logs (
    id TEXT PRIMARY KEY,
    student_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    email_type TEXT NOT NULL, -- 'welcome', 'weekly_progress', 'password_reset', etc.
    recipient TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'queued', -- 'queued', 'sent', 'failed', 'bounced'
    bounce_reason TEXT,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_email_logs_recipient ON email_logs(recipient);

-- 10. Analytics Events Table
CREATE TABLE IF NOT EXISTS analytics_events (
    id TEXT PRIMARY KEY,
    student_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    event_type TEXT NOT NULL, -- 'study_hours', 'quiz_completed', 'ai_request'
    category TEXT NOT NULL, -- 'engagement', 'platform', 'error'
    value_text TEXT,
    value_numeric REAL,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_analytics_event_type ON analytics_events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_student ON analytics_events(student_id);

-- 11. Analytics Daily Aggregations
CREATE TABLE IF NOT EXISTS analytics_daily (
    id TEXT PRIMARY KEY,
    day_date TEXT NOT NULL UNIQUE,
    study_hours REAL DEFAULT 0.0,
    active_users_count INTEGER DEFAULT 0,
    ai_requests_count INTEGER DEFAULT 0,
    error_count INTEGER DEFAULT 0
);

-- 12. Analytics Weekly Aggregations
CREATE TABLE IF NOT EXISTS analytics_weekly (
    id TEXT PRIMARY KEY,
    week_start TEXT NOT NULL UNIQUE,
    study_hours REAL DEFAULT 0.0,
    average_accuracy REAL DEFAULT 0.0,
    weak_topics TEXT, -- JSON array
    strong_topics TEXT, -- JSON array
    goals_next_week TEXT -- JSON array
);

-- 13. Analytics Monthly Aggregations
CREATE TABLE IF NOT EXISTS analytics_monthly (
    id TEXT PRIMARY KEY,
    month_start TEXT NOT NULL UNIQUE,
    study_hours REAL DEFAULT 0.0,
    active_users_count INTEGER DEFAULT 0,
    completion_rate REAL DEFAULT 0.0
);

-- 14. Worker Logs Table
CREATE TABLE IF NOT EXISTS worker_logs (
    id TEXT PRIMARY KEY,
    request_id TEXT,
    user_id TEXT,
    log_level TEXT NOT NULL, -- 'TRACE', 'DEBUG', 'INFO', 'WARN', 'ERROR', 'FATAL'
    worker_name TEXT NOT NULL,
    module_name TEXT NOT NULL,
    latency_ms INTEGER DEFAULT 0,
    status_code INTEGER,
    ip TEXT,
    country TEXT,
    ai_provider TEXT,
    prompt_tokens INTEGER DEFAULT 0,
    completion_tokens INTEGER DEFAULT 0,
    cache_hit_ratio REAL DEFAULT 0.0,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_worker_logs_request ON worker_logs(request_id);

-- 15. Error Logs Table
CREATE TABLE IF NOT EXISTS error_logs (
    id TEXT PRIMARY KEY,
    request_id TEXT,
    user_id TEXT,
    error_type TEXT NOT NULL,
    message TEXT NOT NULL,
    stack_trace TEXT,
    created_at TEXT NOT NULL
);

-- 16. Health Snapshots Table
CREATE TABLE IF NOT EXISTS health_snapshots (
    id TEXT PRIMARY KEY,
    component_name TEXT NOT NULL, -- 'D1', 'KV', 'R2', 'Gemini'
    status TEXT NOT NULL, -- 'healthy', 'degraded', 'down'
    latency_ms INTEGER DEFAULT 0,
    error_message TEXT,
    created_at TEXT NOT NULL
);

-- 17. System Alerts Table
CREATE TABLE IF NOT EXISTS system_alerts (
    id TEXT PRIMARY KEY,
    alert_level TEXT NOT NULL, -- 'info', 'warning', 'critical'
    message TEXT NOT NULL,
    resolved INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
);

-- 18. Stream Sessions Table
CREATE TABLE IF NOT EXISTS stream_sessions (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_type TEXT NOT NULL, -- 'chat', 'tutor', 'doubt'
    token_count INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
);
