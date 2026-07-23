-- Migration: 0007_create_api_keys.sql
-- Description: Create api_keys table for developer and service authentication
-- Engine: Cloudflare D1 / SQLite

CREATE TABLE IF NOT EXISTS api_keys (
    id TEXT PRIMARY KEY NOT NULL,
    owner_id TEXT NOT NULL,
    name TEXT NOT NULL,
    key_prefix TEXT NOT NULL,
    key_hash TEXT NOT NULL,
    scopes_json TEXT NOT NULL DEFAULT '[]',
    rate_limit_per_min INTEGER NOT NULL DEFAULT 60,
    is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
    expires_at TEXT,
    last_used_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    CONSTRAINT fk_api_keys_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Index for incoming API key verification seek
CREATE INDEX IF NOT EXISTS idx_api_keys_hash 
ON api_keys(key_hash);

-- Index for owner key management dashboard
CREATE INDEX IF NOT EXISTS idx_api_keys_owner 
ON api_keys(owner_id);
