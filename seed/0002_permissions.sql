-- =====================================================================
-- Seed: 0002_permissions.sql
-- Module: Identity / Seed Data
-- Target Database: Cloudflare D1 (SQLite Engine at Edge)
--
-- PURPOSE:
-- Seeds default system permission primitives into the 'permissions' table.
-- =====================================================================

INSERT INTO permissions (id, key, module, description, created_at) VALUES
-- Identity Module Permissions
('perm-0001-4372-a567-0e02b2c3d001', 'users:read', 'identity', 'Ability to view user account profiles and details', datetime('now')),
('perm-0002-4372-a567-0e02b2c3d002', 'users:write', 'identity', 'Ability to create or modify user accounts', datetime('now')),
('perm-0003-4372-a567-0e02b2c3d003', 'users:delete', 'identity', 'Ability to suspend or soft-delete user accounts', datetime('now')),
('perm-0004-4372-a567-0e02b2c3d004', 'roles:manage', 'identity', 'Ability to create, modify, or assign RBAC roles', datetime('now')),

-- Content Module Permissions
('perm-0005-4372-a567-0e02b2c3d005', 'content:create', 'content', 'Ability to author notes, questions, and assignments', datetime('now')),
('perm-0006-4372-a567-0e02b2c3d006', 'content:review', 'content', 'Ability to review, approve, or reject pending content', datetime('now')),
('perm-0007-4372-a567-0e02b2c3d007', 'content:publish', 'content', 'Ability to publish content directly to student catalogs', datetime('now')),
('perm-0008-4372-a567-0e02b2c3d008', 'content:delete', 'content', 'Ability to archive or soft-delete content items', datetime('now')),

-- Assessment Module Permissions
('perm-0009-4372-a567-0e02b2c3d009', 'quizzes:attempt', 'assessment', 'Ability to start and submit quiz attempts', datetime('now')),
('perm-0010-4372-a567-0e02b2c3d010', 'quizzes:grade', 'assessment', 'Ability to grade assignment submissions and manual quizzes', datetime('now')),

-- Audit & Administration Permissions
('perm-0011-4372-a567-0e02b2c3d011', 'audit:read', 'administration', 'Ability to view system audit logs and security events', datetime('now')),
('perm-0012-4372-a567-0e02b2c3d012', 'settings:manage', 'administration', 'Ability to modify dynamic system runtime settings', datetime('now'))
ON CONFLICT(key) DO UPDATE SET
description = excluded.description;
