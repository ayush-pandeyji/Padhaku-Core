-- ===============================================================================
-- MIGRATION: 0021_ai_learning_system.sql
-- PURPOSE: Schema tables for Sprint 5 AI Learning System
-- ===============================================================================

-- 1. Student AI Memory Table (Long-term / Short-term context)
CREATE TABLE IF NOT EXISTS student_ai_memory (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    memory_key TEXT NOT NULL, -- e.g., 'preferred_language', 'study_habits'
    memory_value TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'preference', -- 'preference', 'habit', 'cognitive', 'history'
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(student_id, memory_key)
);

CREATE INDEX IF NOT EXISTS idx_ai_mem_student ON student_ai_memory(student_id);

-- 2. Student Learning Profiles Table
CREATE TABLE IF NOT EXISTS student_learning_profiles (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    preferred_explanation_style TEXT DEFAULT 'concept-first', -- 'concept-first', 'beginner', 'intermediate', 'advanced'
    preferred_language TEXT DEFAULT 'English',
    average_attention_span_minutes INTEGER DEFAULT 25,
    daily_study_duration_minutes INTEGER DEFAULT 120,
    difficulty_preference TEXT DEFAULT 'medium', -- 'easy', 'medium', 'hard'
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(student_id)
);

CREATE INDEX IF NOT EXISTS idx_student_lp_student ON student_learning_profiles(student_id);

-- 3. Student Learning Goals Table
CREATE TABLE IF NOT EXISTS student_learning_goals (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    target_exam TEXT, -- e.g., 'GATE', 'JEE', 'NEET'
    target_date TEXT,
    is_completed INTEGER DEFAULT 0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_learning_goals_student ON student_learning_goals(student_id);

-- 4. Student Study Plans Table (Part 4)
CREATE TABLE IF NOT EXISTS student_study_plans (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_type TEXT NOT NULL, -- 'exam_date_based', 'daily_goal', 'semester', 'backlog_recovery', 'crash_course'
    daily_tasks TEXT NOT NULL, -- JSON array of tasks
    weekly_goals TEXT, -- JSON array of goals
    status TEXT NOT NULL DEFAULT 'active', -- 'active', 'completed', 'paused'
    missed_days_count INTEGER DEFAULT 0,
    last_rebalanced_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_study_plans_student ON student_study_plans(student_id);

-- 5. Student AI Recommendations Table (Part 6)
CREATE TABLE IF NOT EXISTS student_recommendations (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recommendation_type TEXT NOT NULL, -- 'pyq', 'quiz', 'notes', 'flashcard', 'video', 'assignment'
    item_id TEXT NOT NULL, -- Reference ID of recommendation target
    title TEXT NOT NULL,
    reasoning TEXT,
    confidence_score REAL DEFAULT 0.0,
    is_resolved INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_recommendations_student ON student_recommendations(student_id);

-- 6. Student Doubt History Table (Part 2)
CREATE TABLE IF NOT EXISTS student_doubt_history (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject TEXT,
    doubt_query TEXT NOT NULL,
    image_url TEXT,
    resolved_explanation TEXT,
    practice_questions TEXT, -- JSON array of generated practice Qs
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_doubt_history_student ON student_doubt_history(student_id);

-- 7. Student Chat History Table (Part 9)
CREATE TABLE IF NOT EXISTS student_chat_history (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL REFERENCES student_ai_sessions(id) ON DELETE CASCADE,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    sender TEXT NOT NULL, -- 'student' or 'ai'
    message_text TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_chat_history_session ON student_chat_history(session_id);

-- 8. Student Learning Gaps Table (Part 5)
CREATE TABLE IF NOT EXISTS student_learning_gaps (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    weak_chapters TEXT, -- JSON array of chapter names
    weak_concepts TEXT, -- JSON array of concepts
    weak_formulas TEXT, -- JSON array of formulas
    weak_numerical_skills INTEGER DEFAULT 0, -- flag/rating 0-5
    weak_theory_skills INTEGER DEFAULT 0,
    passing_probability REAL DEFAULT 0.0,
    distinction_probability REAL DEFAULT 0.0,
    forgetting_probability REAL DEFAULT 0.0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(student_id, subject)
);

CREATE INDEX IF NOT EXISTS idx_learning_gaps_student ON student_learning_gaps(student_id);

-- 9. Student Mastery Scores Table (Part 5)
CREATE TABLE IF NOT EXISTS student_mastery_scores (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    chapter TEXT NOT NULL,
    mastery_score REAL DEFAULT 0.0,
    confidence_score REAL DEFAULT 0.0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(student_id, subject, chapter)
);

CREATE INDEX IF NOT EXISTS idx_mastery_scores_student ON student_mastery_scores(student_id);

-- 10. Student Revision History Table (Part 7)
CREATE TABLE IF NOT EXISTS student_revision_history (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    revision_type TEXT NOT NULL, -- 'daily', 'weekly', 'countdown', 'rapid'
    completed_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_revision_history_student ON student_revision_history(student_id);

-- 11. Student AI Sessions Table
CREATE TABLE IF NOT EXISTS student_ai_sessions (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ai_sessions_student ON student_ai_sessions(student_id);

-- 12. Student AI Feedback Table
CREATE TABLE IF NOT EXISTS student_ai_feedback (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    target_type TEXT NOT NULL, -- 'tutor', 'doubt', 'chat'
    target_id TEXT NOT NULL, -- Reference ID of response
    rating INTEGER NOT NULL, -- 1 to 5
    comment TEXT,
    created_at TEXT NOT NULL
);
