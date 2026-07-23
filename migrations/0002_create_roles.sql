-- Migration: 0002_create_roles.sql
-- Description: Create roles table for RBAC role definitions
-- Engine: Cloudflare D1 / SQLite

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
