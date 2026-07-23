-- Migration: 0001_create_users.sql
-- Description: Create users table for primary identity management in Padhaku-Core
-- Engine: Cloudflare D1 / SQLite

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    full_name TEXT NOT NULL,
    display_name TEXT,
    avatar_url TEXT,
    locale TEXT NOT NULL DEFAULT 'en_IN',
    timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('pending', 'active', 'suspended', 'deactivated')),
    email_verified_at TEXT,
    phone_verified_at TEXT,
    last_login_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now')),
    deleted_at TEXT
);

-- Unique index on active email accounts
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_email 
ON users(email) 
WHERE deleted_at IS NULL;

-- Unique index on active phone numbers (when provided)
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_phone 
ON users(phone) 
WHERE phone IS NOT NULL AND deleted_at IS NULL;

-- Secondary index for admin filtering and status reporting
CREATE INDEX IF NOT EXISTS idx_users_status_created 
ON users(status, created_at);
