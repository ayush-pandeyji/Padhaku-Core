-- =====================================================================
-- Migration: 0005_create_user_roles.sql
-- Module: Identity
-- Target Database: Cloudflare D1 (SQLite Engine at Edge)
--
-- PURPOSE:
-- Creates the 'user_roles' junction table mapping assigned roles to users.
--
-- KEY & CONSTRAINT RATIONALE:
-- 1. Composite Primary Key: PRIMARY KEY (user_id, role_id). Natively
--    guarantees a user cannot be assigned the same role twice.
-- 2. Foreign Key Strategy: ON DELETE CASCADE on both user_id and role_id.
--    Deleting a user or role automatically purges the junction mapping.
--
-- INDEX RATIONALE:
-- - Primary Key Index covers (user_id, role_id) queries during auth token generation.
-- - 'idx_user_roles_role': Reverse index on (role_id) enables rapid querying
--   of all users assigned a specific role (e.g. all 'teacher' accounts).
-- =====================================================================

CREATE TABLE IF NOT EXISTS user_roles (
    user_id TEXT NOT NULL,
    role_id TEXT NOT NULL,
    assigned_by TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, role_id),
    CONSTRAINT fk_user_roles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_user_roles_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
);

-- Reverse index for role-to-user queries
CREATE INDEX IF NOT EXISTS idx_user_roles_role 
ON user_roles(role_id);
