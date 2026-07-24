-- ===============================================================================
-- MIGRATION: 0018_create_search_keywords.sql
-- PURPOSE: Schema for Suggestions, Autocomplete, and Trending keywords table
-- ===============================================================================

CREATE TABLE IF NOT EXISTS search_keywords (
    id TEXT PRIMARY KEY,
    keyword TEXT NOT NULL UNIQUE,
    search_count INTEGER NOT NULL DEFAULT 1,
    daily_count INTEGER NOT NULL DEFAULT 1,
    weekly_count INTEGER NOT NULL DEFAULT 1,
    monthly_count INTEGER NOT NULL DEFAULT 1,
    last_searched_at TEXT NOT NULL,
    created_at TEXT NOT NULL
);

-- Suggestions and Autocomplete Indexes
CREATE INDEX IF NOT EXISTS idx_search_keywords_keyword ON search_keywords(keyword);
CREATE INDEX IF NOT EXISTS idx_search_keywords_count ON search_keywords(search_count DESC);
CREATE INDEX IF NOT EXISTS idx_search_keywords_last_searched ON search_keywords(last_searched_at DESC);
