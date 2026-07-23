-- Migration 0011: Enterprise Assessment Engine
-- Description: Quizzes, question bank, option choices, attempt sessions, auto-save responses, and result analytics.

-- 1. Quizzes & Test Manifests Table
CREATE TABLE IF NOT EXISTS quizzes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  creator_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  subject_id TEXT REFERENCES subjects(id) ON DELETE SET NULL,
  platform_id TEXT REFERENCES platforms(id) ON DELETE SET NULL,
  module_type TEXT NOT NULL DEFAULT 'quiz', -- 'quiz', 'mock_test', 'daily_challenge', 'weekly_challenge', 'live_exam', 'pyq', 'assignment', 'question_bank'
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  total_marks INTEGER NOT NULL DEFAULT 100,
  pass_marks INTEGER NOT NULL DEFAULT 40,
  shuffle_questions INTEGER NOT NULL DEFAULT 1,
  show_instant_results INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'draft', -- 'draft', 'published', 'closed'
  start_at TEXT,
  end_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_quizzes_subject_status ON quizzes(subject_id, status);
CREATE INDEX IF NOT EXISTS idx_quizzes_module_type ON quizzes(module_type);

-- 2. Quiz Questions & Question Bank Table
CREATE TABLE IF NOT EXISTS quiz_questions (
  id TEXT PRIMARY KEY,
  quiz_id TEXT REFERENCES quizzes(id) ON DELETE CASCADE,
  subject_id TEXT REFERENCES subjects(id) ON DELETE SET NULL,
  topic_id TEXT,
  question_type TEXT NOT NULL DEFAULT 'single_choice', -- 'single_choice', 'multiple_choice', 'true_false', 'fill_blank', 'numerical', 'subjective', 'file_upload', 'diagram', 'coding'
  question_body TEXT NOT NULL,
  solution_explanation TEXT,
  difficulty TEXT NOT NULL DEFAULT 'medium', -- 'easy', 'medium', 'hard', 'expert'
  marks INTEGER NOT NULL DEFAULT 4,
  negative_marks INTEGER NOT NULL DEFAULT 1,
  source TEXT NOT NULL DEFAULT 'teacher', -- 'teacher', 'ai_generated', 'imported'
  status TEXT NOT NULL DEFAULT 'approved', -- 'draft', 'in_review', 'approved', 'rejected'
  version INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_qq_subject_difficulty ON quiz_questions(subject_id, difficulty, status);
CREATE INDEX IF NOT EXISTS idx_qq_type ON quiz_questions(question_type);
CREATE INDEX IF NOT EXISTS idx_qq_quiz ON quiz_questions(quiz_id);

-- 3. Question Options Choices Table
CREATE TABLE IF NOT EXISTS question_options (
  id TEXT PRIMARY KEY,
  question_id TEXT NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
  option_text TEXT NOT NULL,
  is_correct INTEGER NOT NULL DEFAULT 0,
  explanation TEXT,
  order_index INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_options_question ON question_options(question_id);

-- 4. Quiz Attempt Sessions Table
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id TEXT PRIMARY KEY,
  quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  attempt_number INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'in_progress', -- 'in_progress', 'submitted', 'timed_out', 'abandoned'
  time_spent_seconds INTEGER NOT NULL DEFAULT 0,
  total_score INTEGER,
  percentage REAL,
  started_at TEXT NOT NULL,
  submitted_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_qa_student_quiz ON quiz_attempts(student_id, quiz_id, attempt_number);
CREATE INDEX IF NOT EXISTS idx_qa_status_started ON quiz_attempts(status, started_at);

-- 5. Auto-Saved Question Responses & Bookmarks Table
CREATE TABLE IF NOT EXISTS quiz_attempt_responses (
  id TEXT PRIMARY KEY,
  attempt_id TEXT NOT NULL REFERENCES quiz_attempts(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES quiz_questions(id) ON DELETE CASCADE,
  user_response TEXT, -- JSON response string e.g. ["opt-1"] or "42"
  is_bookmarked INTEGER DEFAULT 0,
  is_marked_for_review INTEGER DEFAULT 0,
  time_spent_seconds INTEGER DEFAULT 0,
  is_correct INTEGER,
  marks_awarded REAL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(attempt_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_responses_attempt ON quiz_attempt_responses(attempt_id);

-- 6. Quiz Scorecard & Analytics Table
CREATE TABLE IF NOT EXISTS quiz_results (
  id TEXT PRIMARY KEY,
  attempt_id TEXT NOT NULL UNIQUE REFERENCES quiz_attempts(id) ON DELETE CASCADE,
  quiz_id TEXT NOT NULL REFERENCES quizzes(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score INTEGER NOT NULL,
  total_marks INTEGER NOT NULL,
  accuracy_percentage REAL NOT NULL,
  correct_count INTEGER NOT NULL,
  incorrect_count INTEGER NOT NULL,
  unattempted_count INTEGER NOT NULL,
  rank INTEGER,
  percentile REAL,
  analytics TEXT, -- JSON analytics breakdown payload
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_results_student ON quiz_results(student_id);
CREATE INDEX IF NOT EXISTS idx_results_quiz_score ON quiz_results(quiz_id, score DESC);
