-- Migration 0012: Enterprise Assignment Engine
-- Description: Assignment manifests, evaluation rubrics, student submission sessions, draft saving, and teacher grading.

-- 1. Master Assignments Table
CREATE TABLE IF NOT EXISTS assignments (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  creator_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  subject_id TEXT REFERENCES subjects(id) ON DELETE SET NULL,
  platform_id TEXT REFERENCES platforms(id) ON DELETE SET NULL,
  assignment_type TEXT NOT NULL DEFAULT 'mixed', -- 'mcq', 'subjective', 'mixed', 'file_upload', 'programming', 'ai_generated'
  max_marks INTEGER NOT NULL DEFAULT 100,
  pass_marks INTEGER NOT NULL DEFAULT 40,
  due_at TEXT NOT NULL,
  available_from TEXT NOT NULL,
  allow_late_submission INTEGER NOT NULL DEFAULT 1,
  late_penalty_percentage INTEGER NOT NULL DEFAULT 10,
  status TEXT NOT NULL DEFAULT 'draft', -- 'draft', 'published', 'closed', 'archived'
  version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_assignments_subject_status ON assignments(subject_id, status);
CREATE INDEX IF NOT EXISTS idx_assignments_due ON assignments(due_at);

-- 2. Evaluation Rubrics Criteria Table
CREATE TABLE IF NOT EXISTS assignment_rubrics (
  id TEXT PRIMARY KEY,
  assignment_id TEXT NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  criteria_name TEXT NOT NULL,
  description TEXT,
  max_points INTEGER NOT NULL,
  order_index INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_rubrics_assignment ON assignment_rubrics(assignment_id);

-- 3. Student Submissions Table
CREATE TABLE IF NOT EXISTS assignment_submissions (
  id TEXT PRIMARY KEY,
  assignment_id TEXT NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'draft', -- 'draft', 'submitted', 'graded', 'returned'
  submission_text TEXT,
  attachment_asset_id TEXT REFERENCES storage_assets(id) ON DELETE SET NULL,
  submitted_at TEXT,
  is_late INTEGER DEFAULT 0,
  score INTEGER,
  teacher_feedback TEXT,
  student_feedback TEXT,
  evaluator_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  evaluated_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(assignment_id, student_id)
);

CREATE INDEX IF NOT EXISTS idx_submissions_asgn_status ON assignment_submissions(assignment_id, status);
CREATE INDEX IF NOT EXISTS idx_submissions_student ON assignment_submissions(student_id);

-- 4. Rubric Evaluation Item Scores Table
CREATE TABLE IF NOT EXISTS assignment_submission_rubric_scores (
  id TEXT PRIMARY KEY,
  submission_id TEXT NOT NULL REFERENCES assignment_submissions(id) ON DELETE CASCADE,
  rubric_id TEXT NOT NULL REFERENCES assignment_rubrics(id) ON DELETE CASCADE,
  points_awarded INTEGER NOT NULL,
  comments TEXT,
  UNIQUE(submission_id, rubric_id)
);

CREATE INDEX IF NOT EXISTS idx_rubric_scores_submission ON assignment_submission_rubric_scores(submission_id);
