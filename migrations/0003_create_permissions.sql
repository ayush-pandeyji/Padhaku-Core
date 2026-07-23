-- =====================================================================
-- Migration: 0003_create_permissions.sql
-- Module: Identity
-- Target Database: Cloudflare D1 (SQLite Engine at Edge)
--
-- PURPOSE:
-- Creates the 'permissions' table defining fine-grained capability primitives
-- formatted as <resource>:<action> (e.g. users:read, content:publish).
--
-- KEY & CONSTRAINT RATIONALE:
-- 1. Primary Key ('id'): UUID v4 (36-character string).
-- 2. Permission Key ('key'): Globally unique string identifier.
-- 3. Module Scope ('module'): Groups permissions by functional domain.
--
-- INDEX RATIONALE:
-- - 'uq_permissions_key': Unique index for instant authorization evaluation.
-- - 'idx_permissions_module': Secondary index for domain module listings.
-- =====================================================================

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
