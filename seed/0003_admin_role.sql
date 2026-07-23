-- =====================================================================
-- Seed: 0003_admin_role.sql
-- Module: Identity / Seed Data
-- Target Database: Cloudflare D1 (SQLite Engine at Edge)
--
-- PURPOSE:
-- Maps all system permissions to the 'super_admin' role in 'role_permissions'.
-- =====================================================================

INSERT INTO role_permissions (role_id, permission_id, created_at)
SELECT 
    'role-0001-4372-a567-0e02b2c3d001' AS role_id,
    id AS permission_id,
    datetime('now') AS created_at
FROM permissions
WHERE NOT EXISTS (
    SELECT 1 FROM role_permissions 
    WHERE role_id = 'role-0001-4372-a567-0e02b2c3d001' 
      AND permission_id = permissions.id
);
