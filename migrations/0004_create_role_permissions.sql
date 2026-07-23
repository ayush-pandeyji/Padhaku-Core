-- Migration: 0004_create_role_permissions.sql
-- Description: Create role_permissions junction table for mapping permissions to roles
-- Engine: Cloudflare D1 / SQLite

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
