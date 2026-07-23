-- =====================================================================
-- Seed: 0001_roles.sql
-- Module: Identity / Seed Data
-- Target Database: Cloudflare D1 (SQLite Engine at Edge)
--
-- PURPOSE:
-- Seeds standard system RBAC roles into the 'roles' table.
-- =====================================================================

INSERT INTO roles (id, name, slug, description, is_system, created_at, updated_at) VALUES
('role-0001-4372-a567-0e02b2c3d001', 'Super Administrator', 'super_admin', 'Full platform access across all environments and security controls', 1, datetime('now'), datetime('now')),
('role-0002-4372-a567-0e02b2c3d002', 'Platform Administrator', 'platform_admin', 'Platform operational control, feature flags, and tenant management', 1, datetime('now'), datetime('now')),
('role-0003-4372-a567-0e02b2c3d003', 'Content Administrator', 'content_admin', 'Full access to create, publish, and manage academic content and taxonomy', 1, datetime('now'), datetime('now')),
('role-0004-4372-a567-0e02b2c3d004', 'Content Reviewer', 'content_reviewer', 'Access to review, approve, or reject pending questions and notes', 1, datetime('now'), datetime('now')),
('role-0005-4372-a567-0e02b2c3d005', 'Teacher', 'teacher', 'Educator access to create questions, notes, assignments, and view student progress', 1, datetime('now'), datetime('now')),
('role-0006-4372-a567-0e02b2c3d006', 'Student', 'student', 'Learner access to attempt quizzes, read notes, submit assignments, and earn XP', 1, datetime('now'), datetime('now')),
('role-0007-4372-a567-0e02b2c3d007', 'Parent / Guardian', 'parent', 'Guardian access to view linked child accounts and progress reports', 1, datetime('now'), datetime('now'))
ON CONFLICT(slug) DO UPDATE SET
name = excluded.name,
description = excluded.description,
updated_at = datetime('now');
