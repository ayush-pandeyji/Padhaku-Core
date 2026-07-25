-- Migration 0014: Extended Student Engine
-- Adds: Student Notes Engine, Daily Challenge, Progress Tracking, File Library

-- 1. Student Personal Notes (Private notes written by student)
CREATE TABLE IF NOT EXISTS student_notes (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  content_ref_id TEXT,            -- optional link to a CMS content item
  content_ref_type TEXT,          -- 'note', 'question', 'lecture', 'pyq'
  tags TEXT,                      -- JSON string array of tags
  is_pinned INTEGER NOT NULL DEFAULT 0,
  is_archived INTEGER NOT NULL DEFAULT 0,
  color TEXT,                     -- highlight color hex
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_student_notes_student ON student_notes(student_id, is_archived);
CREATE INDEX IF NOT EXISTS idx_student_notes_pinned ON student_notes(student_id, is_pinned);

-- 2. Daily Challenges (Challenge state per student per day)
CREATE TABLE IF NOT EXISTS student_daily_challenges (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_date TEXT NOT NULL,            -- ISO date YYYY-MM-DD
  challenge_ref_id TEXT,                   -- optional assessment or question set ref
  status TEXT NOT NULL DEFAULT 'pending',  -- 'pending', 'in_progress', 'completed', 'skipped'
  score INTEGER,
  max_score INTEGER,
  xp_earned INTEGER NOT NULL DEFAULT 0,
  coins_earned INTEGER NOT NULL DEFAULT 0,
  started_at TEXT,
  completed_at TEXT,
  created_at TEXT NOT NULL,
  UNIQUE(student_id, challenge_date)
);

CREATE INDEX IF NOT EXISTS idx_daily_challenge_student ON student_daily_challenges(student_id, challenge_date);

-- 3. Subject / Topic Progress Tracking
CREATE TABLE IF NOT EXISTS student_progress (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  subject_id TEXT,
  topic_id TEXT,
  resource_type TEXT NOT NULL DEFAULT 'topic',  -- 'subject', 'topic', 'chapter'
  resource_name TEXT NOT NULL,
  completed_items INTEGER NOT NULL DEFAULT 0,
  total_items INTEGER NOT NULL DEFAULT 1,
  mastery_score INTEGER NOT NULL DEFAULT 0,     -- 0–100 mastery percentage
  last_studied_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_progress_student_unique ON student_progress(student_id, resource_type, COALESCE(subject_id,''), COALESCE(topic_id,''));
CREATE INDEX IF NOT EXISTS idx_progress_student ON student_progress(student_id, resource_type);
CREATE INDEX IF NOT EXISTS idx_progress_mastery ON student_progress(student_id, mastery_score);

-- 4. File Library (Student-curated file collection: saved, pinned, tagged files)
CREATE TABLE IF NOT EXISTS student_file_library (
  id TEXT PRIMARY KEY,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  asset_id TEXT NOT NULL REFERENCES storage_assets(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_type TEXT,                 -- 'pdf', 'video', 'image', 'doc'
  file_size INTEGER,
  tags TEXT,                      -- JSON string array
  is_pinned INTEGER NOT NULL DEFAULT 0,
  is_favorite INTEGER NOT NULL DEFAULT 0,
  source_type TEXT,               -- 'download', 'upload', 'shared'
  added_at TEXT NOT NULL,
  UNIQUE(student_id, asset_id)
);

CREATE INDEX IF NOT EXISTS idx_file_library_student ON student_file_library(student_id, is_favorite);
