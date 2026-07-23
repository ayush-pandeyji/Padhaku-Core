-- Migration: 0006_create_sessions.sql
-- Description: Create sessions table for user authentication sessions
-- Engine: Cloudflare D1 / SQLite

CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY NOT NULL,
    user_id TEXT NOT NULL,
    refresh_token_hash TEXT NOT NULL,
    device_type TEXT NOT NULL DEFAULT 'web' CHECK (device_type IN ('web', 'android', 'ios', 'desktop')),
    user_agent TEXT,
    ip_address TEXT,
    is_revoked INTEGER NOT NULL DEFAULT 0 CHECK (is_revoked IN (0, 1)),
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    last_active_at TEXT NOT NULL DEFAULT (datetime('now')),
    CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Index for session validation and active lookup
CREATE INDEX IF NOT EXISTS idx_sessions_user_status 
ON sessions(user_id, is_revoked, expires_at);

-- Index for refresh token hash lookup
CREATE INDEX IF NOT EXISTS idx_sessions_token_hash 
ON sessions(refresh_token_hash);
