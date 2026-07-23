-- =====================================================================
-- Migration: 0004_create_role_permissions.sql
-- Module: Identity
-- Target Database: Cloudflare D1 (SQLite Engine at Edge)
--
-- PURPOSE:
-- Creates the 'role_permissions' junction table mapping permissions to roles.
--
-- KEY & CONSTRAINT RATIONALE:
-- 1. Composite Primary Key: PRIMARY KEY (role_id, permission_id). Natively
--    guarantees a permission cannot be mapped twice to the same role without
--    secondary index overhead.
-- 2. Foreign Key Strategy: ON DELETE CASCADE on both role_id and permission_id.
--    If a role or permission is removed, junction entries are purged automatically.
--
-- INDEX RATIONALE:
-- - Primary Key Index automatically covers queries starting with (role_id).
-- - 'idx_role_permissions_perm': Reverse index on (permission_id) allows fast
--   lookup of all roles holding a given permission.
-- =====================================================================

CREATE TABLE IF NOT EXISTS role_permissions (
    role_id TEXT NOT NULL,
    permission_id TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (role_id, permission_id),
    CONSTRAINT fk_role_permissions_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
    CONSTRAINT fk_role_permissions_perm FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

-- Reverse index for permission-to-role queries
CREATE INDEX IF NOT EXISTS idx_role_permissions_perm 
ON role_permissions(permission_id);
