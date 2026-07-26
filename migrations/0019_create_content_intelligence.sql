-- ===============================================================================
-- MIGRATION: 0019_create_content_intelligence.sql
-- PURPOSE: Schema for Content Intelligence Engine (pipeline tracking, extraction, analysis, PYQ and generated assets)
-- ===============================================================================

-- 1. Content Intelligence Jobs Tracker
CREATE TABLE IF NOT EXISTS intelligence_jobs (
    id TEXT PRIMARY KEY,
    owner_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    asset_id TEXT REFERENCES storage_assets(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
    stage TEXT NOT NULL DEFAULT 'upload', -- 'upload', 'extraction', 'analysis', 'generation', 'completed'
    subject TEXT,
    error_message TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_intel_jobs_owner ON intelligence_jobs(owner_id);
CREATE INDEX IF NOT EXISTS idx_intel_jobs_status ON intelligence_jobs(status);
CREATE INDEX IF NOT EXISTS idx_intel_jobs_stage ON intelligence_jobs(stage);

-- 2. Document Extraction Outputs
CREATE TABLE IF NOT EXISTS extracted_contents (
    id TEXT PRIMARY KEY,
    job_id TEXT NOT NULL REFERENCES intelligence_jobs(id) ON DELETE CASCADE,
    extracted_text TEXT NOT NULL,
    formulas TEXT, -- JSON array of LaTeX equations
    tables TEXT, -- JSON array of parsed tables
    images TEXT, -- JSON array of extracted image paths
    page_count INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_extracted_job ON extracted_contents(job_id);

-- 3. AI Academic Classification & Metadata
CREATE TABLE IF NOT EXISTS ai_analyses (
    id TEXT PRIMARY KEY,
    job_id TEXT NOT NULL REFERENCES intelligence_jobs(id) ON DELETE CASCADE,
    university TEXT,
    college TEXT,
    branch TEXT,
    semester INTEGER,
    subject TEXT,
    module TEXT,
    unit TEXT,
    chapter TEXT,
    topic TEXT,
    subtopic TEXT,
    difficulty TEXT, -- 'easy', 'medium', 'hard'
    keywords TEXT, -- JSON string array
    learning_outcomes TEXT, -- JSON string array
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ai_analysis_job ON ai_analyses(job_id);

-- 4. Previous Year Paper Boundary Detections
CREATE TABLE IF NOT EXISTS pyq_analyses (
    id TEXT PRIMARY KEY,
    job_id TEXT NOT NULL REFERENCES intelligence_jobs(id) ON DELETE CASCADE,
    questions TEXT, -- JSON array of { questionNumber, marks, type, body, bloomTaxonomy }
    repeated_questions_count INTEGER DEFAULT 0,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pyq_analysis_job ON pyq_analyses(job_id);

-- 5. AI Generated Learning Resources Linkages
CREATE TABLE IF NOT EXISTS ai_generated_assets (
    id TEXT PRIMARY KEY,
    job_id TEXT NOT NULL REFERENCES intelligence_jobs(id) ON DELETE CASCADE,
    quiz_id TEXT REFERENCES quizzes(id) ON DELETE SET NULL,
    revision_notes TEXT, -- Markdown notes content
    flashcards TEXT, -- JSON array of { front, back }
    formula_sheet TEXT, -- LaTeX/Markdown formulas
    mind_map TEXT, -- Mermaid.js flowchart code
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_ai_assets_job ON ai_generated_assets(job_id);
CREATE INDEX IF NOT EXISTS idx_ai_assets_quiz ON ai_generated_assets(quiz_id);
