-- Migration: 0020_create_student_projects.sql
-- Student Projects Showcase Module
-- Projects created by students, reviewed/approved by admins, with upvoting.

CREATE TABLE IF NOT EXISTS student_projects (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  user_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  department TEXT NOT NULL,
  github_url TEXT,
  live_url TEXT,
  tech_stack TEXT,          -- JSON array of technology strings
  status TEXT NOT NULL DEFAULT 'pending',  -- pending | approved | rejected
  upvotes INTEGER NOT NULL DEFAULT 0,
  approved_by TEXT,          -- admin user_id who approved
  approved_at TEXT,
  rejection_reason TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS student_project_upvotes (
  id TEXT PRIMARY KEY DEFAULT (lower(hex(randomblob(16)))),
  project_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  FOREIGN KEY (project_id) REFERENCES student_projects(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  UNIQUE(project_id, user_id)  -- one upvote per user per project
);

CREATE INDEX IF NOT EXISTS idx_student_projects_user_id ON student_projects(user_id);
CREATE INDEX IF NOT EXISTS idx_student_projects_status ON student_projects(status);
CREATE INDEX IF NOT EXISTS idx_student_projects_created_at ON student_projects(created_at);
CREATE INDEX IF NOT EXISTS idx_student_project_upvotes_project_id ON student_project_upvotes(project_id);
