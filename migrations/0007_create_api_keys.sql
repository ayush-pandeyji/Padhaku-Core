-- =====================================================================
-- Migration: 0007_create_api_keys.sql
-- Module: Identity
-- Target Database: Cloudflare D1 (SQLite Engine at Edge)
--
-- PURPOSE:
-- Creates the 'api_keys' table for developer API access and internal service-to-service
-- authentication tokens.
--
-- SECURITY & OWASP RATIONALE:
-- 1. One-Time Secret Disclosure: Raw API key secrets are returned once upon creation.
--    D1 stores only the display prefix ('key_prefix') and SHA-256 hash ('key_hash').
-- 2. Scoped Permissions: 'scopes_json' holds JSON string array of authorized capabilities.
-- 3. Rate Limiting: 'rate_limit_per_min' defines per-key quota enforcement bounds.
-- 4. Foreign Key Strategy: ON DELETE CASCADE on owner_id -> users(id).
--
-- INDEX RATIONALE:
-- - 'idx_api_keys_hash': Direct index on (key_hash) for rapid API key verification seek.
-- - 'idx_api_keys_owner': Index on (owner_id) for developer dashboard key listing.
-- =====================================================================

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
