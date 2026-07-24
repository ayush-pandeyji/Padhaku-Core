-- ===============================================================================
-- MIGRATION: 0016_create_search_index.sql
-- PURPOSE: Schema for platform-wide Search Index table in Cloudflare D1
-- ===============================================================================

CREATE TABLE IF NOT EXISTS search_index (
    id TEXT PRIMARY KEY,
    entity_type TEXT NOT NULL,
    entity_id TEXT NOT NULL,
    platform_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    keywords TEXT, -- JSON array or space-separated terms
    searchable_content TEXT NOT NULL,
    subject TEXT,
    branch TEXT,
    semester INTEGER,
    language TEXT DEFAULT 'en',
    tags TEXT, -- JSON array of tags
    visibility TEXT DEFAULT 'public',
    status TEXT DEFAULT 'active',
    author_id TEXT,
    popularity_score REAL DEFAULT 0.0,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    deleted_at TEXT, -- Soft delete timestamp
    search_version INTEGER DEFAULT 1,
    vector_id TEXT -- Future vector embedding identifier placeholder
);

-- Performance Indexes
CREATE INDEX IF NOT EXISTS idx_search_index_entity ON search_index(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_search_index_platform ON search_index(platform_id);
CREATE INDEX IF NOT EXISTS idx_search_index_status_visibility ON search_index(status, visibility);
CREATE INDEX IF NOT EXISTS idx_search_index_subject_branch ON search_index(subject, branch);
CREATE INDEX IF NOT EXISTS idx_search_index_popularity ON search_index(popularity_score DESC);
CREATE INDEX IF NOT EXISTS idx_search_index_deleted ON search_index(deleted_at);
