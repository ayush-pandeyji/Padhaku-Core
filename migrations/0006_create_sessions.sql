-- =====================================================================
-- Migration: 0006_create_sessions.sql
-- Module: Identity
-- Target Database: Cloudflare D1 (SQLite Engine at Edge)
--
-- PURPOSE:
-- Creates the 'sessions' table for user authentication sessions, stateful token
-- revocation, device metadata, and IP security auditing.
--
-- SECURITY & OWASP RATIONALE:
-- 1. Refresh Token Hashing: Plaintext tokens are NEVER stored. Only SHA-256
--    hashes ('refresh_token_hash') are stored to mitigate database breach leaks.
-- 2. Foreign Key Strategy: ON DELETE CASCADE on user_id -> users(id).
-- 3. Device Check: CHECK constraint limits device types to 'web', 'android', 'ios', 'desktop'.
-- 4. Revocation Flag: 'is_revoked' (0 or 1) allows instant remote logout across devices.
--
-- INDEX RATIONALE:
-- - 'idx_sessions_user_status': Composite index (user_id, is_revoked, expires_at)
--   enables sub-millisecond session validation on every Worker API request.
-- - 'idx_sessions_token_hash': Index on (refresh_token_hash) for fast token refresh.
-- =====================================================================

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
