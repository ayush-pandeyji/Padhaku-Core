-- =====================================================================
-- Migration: 0002_create_roles.sql
-- Module: Identity
-- Target Database: Cloudflare D1 (SQLite Engine at Edge)
--
-- PURPOSE:
-- Creates the 'roles' table defining Role-Based Access Control (RBAC)
-- access levels (e.g. super_admin, platform_admin, teacher, student).
--
-- KEY & CONSTRAINT RATIONALE:
-- 1. Primary Key ('id'): UUID v4 (36-character string).
-- 2. Unique Slug ('slug'): Machine-readable identifier must be unique.
-- 3. System Role Flag ('is_system'): CHECK constraint (0 or 1). Protects core
--    built-in roles from administrative deletion.
--
-- INDEX RATIONALE:
-- - 'uq_roles_slug': Sub-millisecond B-Tree lookup for RBAC authorization checks.
-- =====================================================================

CREATE TABLE IF NOT EXISTS roles (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    description TEXT,
    is_system INTEGER NOT NULL DEFAULT 0 CHECK (is_system IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Unique index on role machine slug
CREATE UNIQUE INDEX IF NOT EXISTS uq_roles_slug 
ON roles(slug);
