-- Migration 0008: Platform Core, Feature Flags, Organizations & Academic Taxonomy
-- Description: Multi-tenant platforms, feature flag toggles, organizations, and academic taxonomy structure.

-- 1. Platforms Registry Table
CREATE TABLE IF NOT EXISTS platforms (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  domain_url TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_platforms_slug ON platforms(slug);
CREATE INDEX IF NOT EXISTS idx_platforms_is_active ON platforms(is_active);

-- 2. Platform Key-Value Settings Table
CREATE TABLE IF NOT EXISTS platform_settings (
  id TEXT PRIMARY KEY,
  platform_id TEXT NOT NULL REFERENCES platforms(id) ON DELETE CASCADE,
  setting_key TEXT NOT NULL,
  setting_value TEXT NOT NULL,
  setting_type TEXT NOT NULL DEFAULT 'string',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(platform_id, setting_key)
);

-- 3. Platform Branding & Themes Table
CREATE TABLE IF NOT EXISTS platform_branding (
  id TEXT PRIMARY KEY,
  platform_id TEXT NOT NULL UNIQUE REFERENCES platforms(id) ON DELETE CASCADE,
  logo_url TEXT,
  favicon_url TEXT,
  primary_color TEXT DEFAULT '#4F46E5',
  secondary_color TEXT DEFAULT '#06B6D4',
  theme_mode TEXT DEFAULT 'system',
  custom_css TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 4. Dynamic Feature Flags Table
CREATE TABLE IF NOT EXISTS feature_flags (
  id TEXT PRIMARY KEY,
  platform_id TEXT REFERENCES platforms(id) ON DELETE CASCADE,
  flag_key TEXT NOT NULL,
  is_enabled INTEGER NOT NULL DEFAULT 1,
  description TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(platform_id, flag_key)
);

CREATE INDEX IF NOT EXISTS idx_feature_flags_lookup ON feature_flags(platform_id, flag_key);

-- 5. Organizations Registry Table
CREATE TABLE IF NOT EXISTS organizations (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL DEFAULT 'educational_group',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_organizations_code ON organizations(code);

-- 6. User-Platform Multi-Tenant Mapping
CREATE TABLE IF NOT EXISTS user_platforms (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform_id TEXT NOT NULL REFERENCES platforms(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL,
  UNIQUE(user_id, platform_id)
);

-- 7. User-Organization Mapping
CREATE TABLE IF NOT EXISTS user_organizations (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  organization_id TEXT NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  role_in_org TEXT DEFAULT 'member',
  created_at TEXT NOT NULL,
  UNIQUE(user_id, organization_id)
);

-- 8. Universities & Educational Boards Table
CREATE TABLE IF NOT EXISTS universities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL DEFAULT 'university',
  state TEXT,
  country TEXT NOT NULL DEFAULT 'IN',
  website_url TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_universities_code ON universities(code);

-- 9. Colleges Table
CREATE TABLE IF NOT EXISTS colleges (
  id TEXT PRIMARY KEY,
  university_id TEXT REFERENCES universities(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  state TEXT,
  city TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_colleges_univ ON colleges(university_id);

-- 10. Departments Table
CREATE TABLE IF NOT EXISTS departments (
  id TEXT PRIMARY KEY,
  college_id TEXT REFERENCES colleges(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 11. Academic Branches / Specializations Table
CREATE TABLE IF NOT EXISTS branches (
  id TEXT PRIMARY KEY,
  department_id TEXT REFERENCES departments(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  degree_level TEXT NOT NULL DEFAULT 'btech',
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_branches_code ON branches(code);

-- 12. Semesters Table
CREATE TABLE IF NOT EXISTS semesters (
  id TEXT PRIMARY KEY,
  branch_id TEXT NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
  semester_number INTEGER NOT NULL,
  name TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_semesters_branch ON semesters(branch_id);

-- 13. Subjects Table
CREATE TABLE IF NOT EXISTS subjects (
  id TEXT PRIMARY KEY,
  semester_id TEXT NOT NULL REFERENCES semesters(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  code TEXT NOT NULL,
  credits INTEGER DEFAULT 4,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_subjects_semester ON subjects(semester_id);

-- Default Platform Entry
INSERT INTO platforms (id, name, slug, description, domain_url, is_active, created_at, updated_at)
VALUES ('plt-0000-0000-0000-000000000001', 'Padhaku Portal', 'padhaku-portal', 'Primary Higher Education Engineering & Tech Learning Portal', 'https://portal.padhaku.app', 1, '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z')
ON CONFLICT(slug) DO NOTHING;

-- Default System Feature Flags (Global)
INSERT INTO feature_flags (id, platform_id, flag_key, is_enabled, description, created_at, updated_at) VALUES
('ff-01', NULL, 'quiz', 1, 'Quiz & Practice Assessment Engine', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
('ff-02', NULL, 'assignments', 1, 'Academic Assignments Module', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
('ff-03', NULL, 'notes', 1, 'Subject Notes & PDFs', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
('ff-04', NULL, 'current_affairs', 1, 'Daily Current Affairs News Feed', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
('ff-05', NULL, 'magazine', 1, 'Monthly Educational Magazine', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
('ff-06', NULL, 'placement', 1, 'Placement & Career Portal', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
('ff-07', NULL, 'ai_tutor', 1, 'Hermes AI Tutor & Chat Integration', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
('ff-08', NULL, 'coding', 1, 'Interactive Coding Sandbox & Problems', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
('ff-09', NULL, 'leaderboard', 1, 'Global & College Student Leaderboards', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
('ff-10', NULL, 'gamification', 1, 'Badges, XP, and Daily Streaks', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z'),
('ff-11', NULL, 'community', 1, 'Peer Q&A and Student Community Forum', '2026-01-01T00:00:00Z', '2026-01-01T00:00:00Z')
ON CONFLICT(platform_id, flag_key) DO NOTHING;
