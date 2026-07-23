-- Migration: 0005_create_user_roles.sql
-- Description: Create user_roles junction table for mapping roles to users
-- Engine: Cloudflare D1 / SQLite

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
