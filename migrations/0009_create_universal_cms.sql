-- Migration 0009: Universal Content Management System (CMS)
-- Description: Unified polymorphic content items, historical versioning snapshots, and content relationship graphs.

-- 1. Polymorphic Content Items Table
CREATE TABLE IF NOT EXISTS content_items (
  id TEXT PRIMARY KEY,
  platform_id TEXT REFERENCES platforms(id) ON DELETE SET NULL,
  subject_id TEXT REFERENCES subjects(id) ON DELETE SET NULL,
  branch_id TEXT REFERENCES branches(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  content_type TEXT NOT NULL, -- 'note', 'assignment', 'quiz', 'question_bank', 'dpp', 'current_affairs', 'magazine', 'pyq', 'announcement', 'study_resource'
  status TEXT NOT NULL DEFAULT 'draft', -- 'draft', 'in_review', 'published', 'archived'
  summary TEXT,
  body TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  parent_id TEXT REFERENCES content_items(id) ON DELETE SET NULL,
  author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  reviewer_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  tags TEXT, -- JSON array of tags e.g. ["btech", "cse", "os"]
  search_metadata TEXT, -- JSON metadata object
  ai_metadata TEXT, -- JSON AI object e.g. {"ai_generated": true, "model": "gemini-1.5"}
  scheduled_at TEXT,
  published_at TEXT,
  deleted_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_content_type_status ON content_items(content_type, status);
CREATE INDEX IF NOT EXISTS idx_content_subject ON content_items(subject_id);
CREATE INDEX IF NOT EXISTS idx_content_platform ON content_items(platform_id);
CREATE INDEX IF NOT EXISTS idx_content_deleted ON content_items(deleted_at);
CREATE INDEX IF NOT EXISTS idx_content_slug ON content_items(slug);

-- 2. Content Historical Versions Snapshot Table
CREATE TABLE IF NOT EXISTS content_versions (
  id TEXT PRIMARY KEY,
  content_id TEXT NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  version INTEGER NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  summary TEXT,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_content_versions_lookup ON content_versions(content_id, version);

-- 3. Content Relationships & Graph Dependencies Table
CREATE TABLE IF NOT EXISTS content_relationships (
  id TEXT PRIMARY KEY,
  source_content_id TEXT NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  target_content_id TEXT NOT NULL REFERENCES content_items(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL DEFAULT 'related', -- 'related', 'prerequisite', 'supplementary', 'parent_child'
  created_at TEXT NOT NULL,
  UNIQUE(source_content_id, target_content_id, relationship_type)
);

CREATE INDEX IF NOT EXISTS idx_content_rel_source ON content_relationships(source_content_id);
CREATE INDEX IF NOT EXISTS idx_content_rel_target ON content_relationships(target_content_id);
