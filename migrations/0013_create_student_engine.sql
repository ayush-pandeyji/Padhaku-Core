-- Migration 0013: Core Student Engine
-- Description: Profiles, Academic Enrollment, Study Planner, Bookmarks, Gamification, Certificates, Notifications, Activity Logs, and Settings.

-- 1. Student Personal Profiles Table
CREATE TABLE IF NOT EXISTS student_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  phone_number TEXT,
  avatar_asset_id TEXT REFERENCES storage_assets(id) ON DELETE SET NULL,
  bio TEXT,
  languages TEXT, -- JSON string array
  preferred_theme TEXT NOT NULL DEFAULT 'light',
  emergency_contact TEXT, -- JSON object string
  social_links TEXT, -- JSON object string
  profile_completion_percentage INTEGER NOT NULL DEFAULT 50,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 2. Student Academic Profiles & Enrollment Table
CREATE TABLE IF NOT EXISTS student_academic_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  platform_id TEXT REFERENCES platforms(id) ON DELETE SET NULL,
  university_id TEXT REFERENCES universities(id) ON DELETE SET NULL,
  college_id TEXT REFERENCES colleges(id) ON DELETE SET NULL,
  department_id TEXT REFERENCES departments(id) ON DELETE SET NULL,
  branch_id TEXT REFERENCES branches(id) ON DELETE SET NULL,
  semester_id TEXT REFERENCES semesters(id) ON DELETE SET NULL,
  batch_year INTEGER,
  enrollment_number TEXT,
  graduation_year INTEGER,
  academic_status TEXT NOT NULL DEFAULT 'active', -- 'active', 'graduated', 'paused'
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 3. Student Bookmarks Table
CREATE TABLE IF NOT EXISTS student_bookmarks (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resource_type TEXT NOT NULL, -- 'note', 'question', 'assignment', 'current_affairs', 'magazine', 'video'
  resource_id TEXT NOT NULL,
  created_at TEXT NOT NULL,
  UNIQUE(student_id, resource_type, resource_id)
);

CREATE INDEX IF NOT EXISTS idx_student_bookmarks ON student_bookmarks(student_id, resource_type);

-- 4. Student Study Planner & Goals Table
CREATE TABLE IF NOT EXISTS student_planner_goals (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  plan_type TEXT NOT NULL DEFAULT 'daily', -- 'daily', 'weekly', 'monthly', 'exam_countdown'
  target_date TEXT NOT NULL,
  is_completed INTEGER DEFAULT 0,
  reminder_at TEXT,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_planner_student ON student_planner_goals(student_id, plan_type);

-- 5. Student Gamification State Table
CREATE TABLE IF NOT EXISTS student_gamification (
  student_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  xp_points INTEGER NOT NULL DEFAULT 0,
  coins INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  streak_count INTEGER NOT NULL DEFAULT 0,
  last_active_date TEXT,
  badges TEXT, -- JSON array
  achievements TEXT, -- JSON array
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 6. Student Certificates Table
CREATE TABLE IF NOT EXISTS student_certificates (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  certificate_type TEXT NOT NULL, -- 'quiz_completion', 'course_completion', 'challenge_win', 'participation'
  title TEXT NOT NULL,
  issuer TEXT NOT NULL DEFAULT 'Padhaku Core',
  verification_code TEXT NOT NULL UNIQUE,
  issued_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_certificates_student ON student_certificates(student_id);

-- 7. Student Notification Inbox Table
CREATE TABLE IF NOT EXISTS student_notifications (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  notification_type TEXT NOT NULL, -- 'assignment', 'quiz', 'result', 'reminder', 'achievement', 'announcement', 'system'
  is_read INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_notifications_student ON student_notifications(student_id, is_read);

-- 8. Student Activity Timeline Audit Log Table
CREATE TABLE IF NOT EXISTS student_activity_logs (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  action_type TEXT NOT NULL, -- 'quiz_attempt', 'assignment_submission', 'download', 'bookmark', 'achievement', 'login', 'profile_update'
  metadata TEXT, -- JSON metadata string
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_activity_student ON student_activity_logs(student_id);

-- 9. Student Application Settings Table
CREATE TABLE IF NOT EXISTS student_settings (
  student_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  theme TEXT NOT NULL DEFAULT 'system',
  language TEXT NOT NULL DEFAULT 'en',
  notification_email INTEGER DEFAULT 1,
  notification_push INTEGER DEFAULT 1,
  privacy_show_rank INTEGER DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 10. Student Downloads Tracking Table
CREATE TABLE IF NOT EXISTS student_downloads (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  asset_id TEXT NOT NULL REFERENCES storage_assets(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  downloaded_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_downloads_student ON student_downloads(student_id);
