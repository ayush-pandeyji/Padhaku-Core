-- =====================================================================
-- Migration: 0001_create_users.sql
-- Module: Identity
-- Target Database: Cloudflare D1 (SQLite Engine at Edge)
--
-- PURPOSE:
-- Creates the root 'users' table representing unified account identity
-- across all Padhaku Education Ecosystem products.
--
-- KEY & CONSTRAINT RATIONALE:
-- 1. Primary Key ('id'): UUID v4 (36-character string) generated at the Worker
--    edge. Prevents sequential enumeration attacks and leaks of business metrics.
-- 2. Email Uniqueness: Enforced via partial unique index 'uq_users_email'
--    WHERE deleted_at IS NULL. Permits account re-registration after soft delete.
-- 3. Phone Uniqueness: Enforced via partial unique index 'uq_users_phone'
--    WHERE phone IS NOT NULL AND deleted_at IS NULL.
-- 4. Status Check: CHECK constraint restricts account states to 'pending',
--    'active', 'suspended', or 'deactivated'.
-- 5. Soft Delete: Uses 'deleted_at' ISO 8601 UTC timestamp. 30-day grace period.
--
-- INDEX RATIONALE:
-- - 'uq_users_email': Sub-millisecond B-Tree lookup for user authentication.
-- - 'uq_users_phone': Sub-millisecond OTP verification lookup.
-- - 'idx_users_status_created': Composite index matching administrative filtering
--   by status and creation order.
-- =====================================================================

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

-- Unique index on active email accounts (OWASP PII uniqueness protection)
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_email 
ON users(email) 
WHERE deleted_at IS NULL;

-- Unique index on active phone numbers (when provided)
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_phone 
ON users(phone) 
WHERE phone IS NOT NULL AND deleted_at IS NULL;

-- Secondary composite index for admin dashboard queries
CREATE INDEX IF NOT EXISTS idx_users_status_created 
ON users(status, created_at);
