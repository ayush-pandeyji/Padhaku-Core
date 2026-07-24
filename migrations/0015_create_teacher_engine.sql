-- Migration 0015: Teacher Engine
-- Description: Profiles, Settings, Class Maps, Notes, and Communications.

CREATE TABLE IF NOT EXISTS teachers (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  institution_name TEXT,
  qualification TEXT,
  bio TEXT,
  verification_status TEXT NOT NULL DEFAULT 'unverified' CHECK(verification_status IN ('unverified', 'verified', 'expert')),
  content_count INTEGER NOT NULL DEFAULT 0,
  is_public INTEGER NOT NULL DEFAULT 1 CHECK(is_public IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_teachers_verification ON teachers(verification_status, is_public);

CREATE TABLE IF NOT EXISTS teacher_settings (
  teacher_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  theme TEXT NOT NULL DEFAULT 'system',
  language TEXT NOT NULL DEFAULT 'en',
  notification_email INTEGER NOT NULL DEFAULT 1 CHECK(notification_email IN (0, 1)),
  notification_push INTEGER NOT NULL DEFAULT 1 CHECK(notification_push IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS teacher_classes (
  id TEXT PRIMARY KEY NOT NULL,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  college_id TEXT REFERENCES colleges(id) ON DELETE SET NULL,
  department_id TEXT REFERENCES departments(id) ON DELETE SET NULL,
  branch_id TEXT REFERENCES branches(id) ON DELETE SET NULL,
  semester_id TEXT REFERENCES semesters(id) ON DELETE SET NULL,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  batch_year INTEGER NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_teacher_classes_lookup ON teacher_classes(teacher_id, subject_id, is_active);

CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE RESTRICT,
  topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
  author_id TEXT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  content_markdown TEXT NOT NULL,
  estimated_read_minutes INTEGER NOT NULL DEFAULT 5 CHECK(estimated_read_minutes BETWEEN 1 AND 180),
  status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft', 'in_review', 'published', 'archived')),
  product_id TEXT NOT NULL DEFAULT 'PORTAL' CHECK(product_id IN ('PORTAL', 'JUNIORS', 'COMPETITIVE', 'GOVT')),
  version INTEGER NOT NULL DEFAULT 1,
  published_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_notes_slug_product ON notes(slug, product_id) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_notes_subject_status ON notes(subject_id, status) WHERE deleted_at IS NULL;
CREATE INDEX IF NOT EXISTS idx_notes_author ON notes(author_id) WHERE deleted_at IS NULL;

CREATE TABLE IF NOT EXISTS teacher_communications (
  id TEXT PRIMARY KEY NOT NULL,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  class_id TEXT REFERENCES teacher_classes(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  communication_type TEXT NOT NULL CHECK(communication_type IN ('announcement', 'message', 'alert')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  deleted_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_teacher_comm_lookup ON teacher_communications(teacher_id, deleted_at);

CREATE TABLE IF NOT EXISTS review_queue (
  id TEXT PRIMARY KEY NOT NULL,
  assigned_reviewer_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL CHECK(content_type IN ('question', 'note')),
  content_id TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected', 'revision_requested')),
  reviewer_notes TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK(is_active IN (0, 1)),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_review_queue_assigned ON review_queue(assigned_reviewer_id, is_active);

CREATE TABLE IF NOT EXISTS teacher_files (
  id TEXT PRIMARY KEY NOT NULL,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  mime_type TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_teacher_files_lookup ON teacher_files(teacher_id);

CREATE TABLE IF NOT EXISTS teacher_calendar_events (
  id TEXT PRIMARY KEY NOT NULL,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  class_id TEXT REFERENCES teacher_classes(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  start_at TEXT NOT NULL,
  end_at TEXT NOT NULL,
  event_type TEXT NOT NULL CHECK(event_type IN ('lecture', 'exam', 'meeting', 'other')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_teacher_calendar_lookup ON teacher_calendar_events(teacher_id, start_at);

CREATE TABLE IF NOT EXISTS teacher_notifications (
  id TEXT PRIMARY KEY NOT NULL,
  teacher_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read INTEGER NOT NULL DEFAULT 0 CHECK(is_read IN (0, 1)),
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_teacher_notifications_unread ON teacher_notifications(teacher_id, is_read);


