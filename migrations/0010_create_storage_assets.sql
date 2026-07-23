-- Migration 0010: Enterprise Storage & Digital Asset Management
-- Description: Physical storage metadata tracking, checksum deduplication, and presigned download tokens.

-- 1. Digital Assets Metadata Table
CREATE TABLE IF NOT EXISTS storage_assets (
  id TEXT PRIMARY KEY,
  owner_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  file_name TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  mime_type TEXT NOT NULL,
  checksum TEXT NOT NULL, -- SHA-256 hex hash (64 chars)
  visibility TEXT NOT NULL DEFAULT 'private', -- 'public', 'private'
  bucket_name TEXT NOT NULL DEFAULT 'padhaku-assets',
  storage_path TEXT NOT NULL,
  module TEXT, -- 'cms', 'assignments', 'users', 'platform'
  platform_id TEXT REFERENCES platforms(id) ON DELETE SET NULL,
  deleted_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE(bucket_name, storage_path)
);

CREATE INDEX IF NOT EXISTS idx_storage_assets_checksum ON storage_assets(checksum);
CREATE INDEX IF NOT EXISTS idx_storage_assets_owner ON storage_assets(owner_id);
CREATE INDEX IF NOT EXISTS idx_storage_assets_visibility ON storage_assets(visibility);
CREATE INDEX IF NOT EXISTS idx_storage_assets_module ON storage_assets(module);
CREATE INDEX IF NOT EXISTS idx_storage_assets_deleted ON storage_assets(deleted_at);

-- 2. Presigned Access Tokens Table
CREATE TABLE IF NOT EXISTS storage_signed_tokens (
  id TEXT PRIMARY KEY,
  asset_id TEXT NOT NULL REFERENCES storage_assets(id) ON DELETE CASCADE,
  token TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_storage_tokens_token ON storage_signed_tokens(token);
