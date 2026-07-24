-- ===============================================================================
-- MIGRATION: 0017_create_search_query_logs.sql
-- PURPOSE: Schema for Search Query Analytics logging table in Cloudflare D1
-- ===============================================================================

CREATE TABLE IF NOT EXISTS search_query_logs (
    id TEXT PRIMARY KEY,
    query TEXT NOT NULL,
    user_id TEXT NOT NULL,
    platform_id TEXT NOT NULL,
    search_time INTEGER NOT NULL, -- Epoch milliseconds timestamp
    execution_time_ms REAL NOT NULL,
    result_count INTEGER NOT NULL DEFAULT 0,
    device TEXT,
    browser TEXT,
    country TEXT,
    ip_address TEXT, -- IP placeholder for anonymized telemetry
    search_source TEXT DEFAULT 'web',
    created_at TEXT NOT NULL
);

-- Analytics & Search Log Indexes
CREATE INDEX IF NOT EXISTS idx_search_logs_query ON search_query_logs(query);
CREATE INDEX IF NOT EXISTS idx_search_logs_user ON search_query_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_search_logs_created ON search_query_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_search_logs_platform ON search_query_logs(platform_id);
