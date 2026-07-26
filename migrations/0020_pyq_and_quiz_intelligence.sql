-- ===============================================================================
-- MIGRATION: 0020_pyq_and_quiz_intelligence.sql
-- PURPOSE: Enterprise schemas for PYQ Intelligence Engine, Quiz Engine, Graph, and Student Profiles
-- ===============================================================================

-- 1. PYQ Papers Metadata Table
CREATE TABLE IF NOT EXISTS pyq_papers (
    id TEXT PRIMARY KEY,
    university TEXT,
    exam TEXT NOT NULL, -- 'GTU', 'GATE', 'JEE', 'NEET', 'UPSC', 'SSC', etc.
    course TEXT,
    branch TEXT,
    semester INTEGER,
    subject TEXT NOT NULL,
    subject_code TEXT,
    exam_type TEXT DEFAULT 'regular',
    session TEXT, -- 'winter', 'summer'
    year INTEGER NOT NULL,
    month TEXT,
    marks INTEGER,
    duration_minutes INTEGER,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pyq_papers_exam_subject ON pyq_papers(exam, subject);
CREATE INDEX IF NOT EXISTS idx_pyq_papers_year ON pyq_papers(year);

-- 2. PYQ Individual Questions Table
CREATE TABLE IF NOT EXISTS pyq_extracted_questions (
    id TEXT PRIMARY KEY,
    paper_id TEXT REFERENCES pyq_papers(id) ON DELETE CASCADE,
    question_number TEXT NOT NULL,
    question_text TEXT NOT NULL,
    marks INTEGER NOT NULL DEFAULT 4,
    question_type TEXT NOT NULL DEFAULT 'theory', -- 'mcq', 'msq', 'numerical', 'fill_blank', 'match', 'true_false', 'assertion_reason', 'case_study', 'paragraph', 'coding', 'subjective', 'diagram', 'formula', 'image'
    difficulty TEXT NOT NULL DEFAULT 'medium', -- 'easy', 'medium', 'hard', 'expert'
    bloom_taxonomy TEXT NOT NULL DEFAULT 'Understand', -- 'Remember', 'Understand', 'Apply', 'Analyze', 'Evaluate', 'Create'
    keywords TEXT, -- JSON array of strings
    chapter TEXT,
    unit TEXT,
    topic TEXT,
    subtopic TEXT,
    is_numerical INTEGER DEFAULT 0,
    is_theory INTEGER DEFAULT 1,
    diagram_present INTEGER DEFAULT 0,
    repeated_flag INTEGER DEFAULT 0,
    expected_time_seconds INTEGER,
    question_embedding TEXT, -- JSON array of floats for similarity search
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_pyq_extracted_paper ON pyq_extracted_questions(paper_id);
CREATE INDEX IF NOT EXISTS idx_pyq_extracted_sub_top ON pyq_extracted_questions(topic, chapter);
CREATE INDEX IF NOT EXISTS idx_pyq_extracted_type_diff ON pyq_extracted_questions(question_type, difficulty);

-- 3. PYQ Analytics Table
CREATE TABLE IF NOT EXISTS pyq_analytics (
    id TEXT PRIMARY KEY,
    subject TEXT NOT NULL,
    exam TEXT NOT NULL,
    repeated_concepts TEXT, -- JSON
    frequent_topics TEXT, -- JSON
    important_derivations TEXT, -- JSON
    important_numericals TEXT, -- JSON
    most_repeated_definitions TEXT, -- JSON
    chapter_weightage TEXT, -- JSON
    topic_weightage TEXT, -- JSON
    unit_weightage TEXT, -- JSON
    trends_over_years TEXT, -- JSON
    pattern_changes TEXT,
    difficulty_evolution TEXT, -- JSON
    predicted_important_topics TEXT, -- JSON
    predicted_probable_questions TEXT, -- JSON
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(subject, exam)
);

CREATE INDEX IF NOT EXISTS idx_pyq_analytics_sub_exam ON pyq_analytics(subject, exam);

-- 4. Question Knowledge Graph Nodes Table
CREATE TABLE IF NOT EXISTS question_knowledge_nodes (
    id TEXT PRIMARY KEY,
    node_type TEXT NOT NULL, -- 'subject', 'chapter', 'topic', 'subtopic', 'question', 'concept', 'formula', 'definition', 'numerical', 'derivation', 'example'
    name TEXT NOT NULL,
    description TEXT,
    meta_payload TEXT, -- JSON payload
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_knowledge_nodes_type ON question_knowledge_nodes(node_type);

-- 5. Question Knowledge Graph Edges Table
CREATE TABLE IF NOT EXISTS question_knowledge_edges (
    id TEXT PRIMARY KEY,
    source_node_id TEXT NOT NULL REFERENCES question_knowledge_nodes(id) ON DELETE CASCADE,
    target_node_id TEXT NOT NULL REFERENCES question_knowledge_nodes(id) ON DELETE CASCADE,
    relation_type TEXT NOT NULL, -- 'belongs_to', 'contains', 'requires', 'formula_for', 'definition_for', 'derivation_for', 'similar_to'
    weight REAL DEFAULT 1.0,
    created_at TEXT NOT NULL,
    UNIQUE(source_node_id, target_node_id, relation_type)
);

CREATE INDEX IF NOT EXISTS idx_knowledge_edges_src_tgt ON question_knowledge_edges(source_node_id, target_node_id);

-- 6. Student Adaptive AI Knowledge Profile Table
CREATE TABLE IF NOT EXISTS student_knowledge_profiles (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    chapter TEXT NOT NULL,
    topic TEXT NOT NULL,
    mastery_score REAL DEFAULT 0.0,
    confidence_score REAL DEFAULT 0.0,
    learning_gap_score REAL DEFAULT 1.0,
    forgetting_probability REAL DEFAULT 0.0,
    last_reviewed_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(student_id, subject, chapter, topic)
);

CREATE INDEX IF NOT EXISTS idx_student_kp ON student_knowledge_profiles(student_id, subject);

-- 7. Student Quiz Result Analytics Table (Materialized for fast querying)
CREATE TABLE IF NOT EXISTS student_quiz_analytics (
    id TEXT PRIMARY KEY,
    student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    quiz_id TEXT REFERENCES quizzes(id) ON DELETE SET NULL,
    attempt_id TEXT REFERENCES quiz_attempts(id) ON DELETE CASCADE,
    accuracy REAL DEFAULT 0.0,
    average_time_per_question REAL DEFAULT 0.0,
    correct_percentage REAL DEFAULT 0.0,
    wrong_percentage REAL DEFAULT 0.0,
    skipped_percentage REAL DEFAULT 0.0,
    speed REAL DEFAULT 0.0,
    weak_chapters TEXT, -- JSON array of weak chapters
    weak_topics TEXT, -- JSON array of weak topics
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_student_qa ON student_quiz_analytics(student_id);
