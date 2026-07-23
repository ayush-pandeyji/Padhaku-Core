-- Migration: 0003_create_permissions.sql
-- Description: Create permissions table for granular system capabilities
-- Engine: Cloudflare D1 / SQLite

CREATE TABLE IF NOT EXISTS permissions (
    id TEXT PRIMARY KEY NOT NULL,
    key TEXT NOT NULL,
    module TEXT NOT NULL,
    description TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Unique index on permission key (<resource>:<action>)
CREATE UNIQUE INDEX IF NOT EXISTS uq_permissions_key 
ON permissions(key);

-- Index for module-based permission queries
CREATE INDEX IF NOT EXISTS idx_permissions_module 
ON permissions(module);
