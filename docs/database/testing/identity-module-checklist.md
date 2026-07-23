# Identity Module Database Verification & Testing Checklist — Padhaku-Core

![Status](https://img.shields.io/badge/status-active-brightgreen)
![Type](https://img.shields.io/badge/type-testing%20checklist-blue)
![Engine](https://img.shields.io/badge/engine-Cloudflare%20D1%20%2F%20SQLite-orange)

## Overview

This document provides the official **Database Verification and Testing Checklist** for the **Identity Module** of Padhaku-Core. It outlines the step-by-step SQL test cases to validate migration ordering, constraint enforcement, foreign key cascade deletions, duplicate prevention, index seek execution, and rollback stability.

---

## Testing Verification Categories

---

### 1. Migration Execution & Order Verification

Verify that all 7 migrations apply cleanly in sequential order without SQL syntax errors or dependency failures.

- [x] **Test 1.1: Sequential DDL Execution**
  - **Command**: `npx wrangler d1 migrations apply padhaku-core-db --local`
  - **Expected Outcome**: All 7 migration files execute cleanly in numerical sequence (`0001` to `0007`).
  - **Verification SQL**:
    ```sql
    SELECT name FROM sqlite_master WHERE type='table' AND name IN ('users', 'roles', 'permissions', 'role_permissions', 'user_roles', 'sessions', 'api_keys');
    -- Expected: 7 rows returned
    ```

---

### 2. Constraint Verification (CHECK, NOT NULL, DEFAULT)

Verify that invalid values are rejected by the SQLite engine constraint checker.

- [x] **Test 2.1: User Status CHECK Constraint**
  - **Action**: Attempt to insert a user with an invalid status (`status = 'invalid_state'`).
  - **SQL**:
    ```sql
    INSERT INTO users (id, email, full_name, status) VALUES ('u-test-01', 'test@padhaku.com', 'Test User', 'invalid_state');
    ```
  - **Expected Outcome**: Fails with `CHECK constraint failed: status IN ('pending', 'active', 'suspended', 'deactivated')`.

- [x] **Test 2.2: Session Device Type CHECK Constraint**
  - **Action**: Insert a session with an unknown device type (`device_type = 'smart_tv'`).
  - **SQL**:
    ```sql
    INSERT INTO sessions (id, user_id, refresh_token_hash, device_type, expires_at) VALUES ('s-test-01', 'u-test-01', 'hash123', 'smart_tv', datetime('now', '+7 days'));
    ```
  - **Expected Outcome**: Fails with `CHECK constraint failed: device_type IN ('web', 'android', 'ios', 'desktop')`.

- [x] **Test 2.3: Boolean Flags CHECK Constraint**
  - **Action**: Insert `roles` or `sessions` with `is_system` or `is_revoked` set to `2`.
  - **Expected Outcome**: Fails with `CHECK constraint failed: in (0, 1)`.

---

### 3. Duplicate Prevention & Partial Unique Index Verification

Verify that duplicate emails, phones, and slugs are blocked for active records, but permitted after soft deletion.

- [x] **Test 3.1: Active Email Duplicate Block**
  - **Action**: Insert two active users with the same email `learner@padhaku.com`.
  - **SQL**:
    ```sql
    INSERT INTO users (id, email, full_name) VALUES ('u-01', 'learner@padhaku.com', 'Learner One');
    INSERT INTO users (id, email, full_name) VALUES ('u-02', 'learner@padhaku.com', 'Learner Two');
    ```
  - **Expected Outcome**: Second insert fails with `UNIQUE constraint failed: users.email`.

- [x] **Test 3.2: Re-registration After Soft Delete**
  - **Action**: Soft delete `u-01` (`UPDATE users SET deleted_at = datetime('now') WHERE id = 'u-01';`), then re-insert `learner@padhaku.com`.
  - **Expected Outcome**: Insert succeeds because partial index `uq_users_email` ignores soft-deleted rows (`WHERE deleted_at IS NULL`).

- [x] **Test 3.3: Role Slug Uniqueness**
  - **Action**: Insert two roles with slug `'admin'`.
  - **Expected Outcome**: Fails with `UNIQUE constraint failed: roles.slug`.

---

### 4. Foreign Key & Cascade Delete Verification

Verify that deleting a parent entity automatically purges child sessions, API keys, and junction entries (`ON DELETE CASCADE`).

- [x] **Test 4.1: User Cascade Deletion**
  - **Action**: Insert user `u-cascade-01`, create an active session, an API key, and assign a role. Then delete user `u-cascade-01`.
  - **SQL**:
    ```sql
    PRAGMA foreign_keys = ON;
    INSERT INTO users (id, email, full_name) VALUES ('u-cas', 'cas@padhaku.com', 'Cas User');
    INSERT INTO sessions (id, user_id, refresh_token_hash, expires_at) VALUES ('s-cas', 'u-cas', 'hash', datetime('now'));
    INSERT INTO api_keys (id, owner_id, name, key_prefix, key_hash) VALUES ('k-cas', 'u-cas', 'Key', 'pk_', 'hash');
    INSERT INTO user_roles (user_id, role_id) VALUES ('u-cas', 'role-0006-4372-a567-0e02b2c3d006');
    
    DELETE FROM users WHERE id = 'u-cas';
    ```
  - **Verification SQL**:
    ```sql
    SELECT COUNT(*) FROM sessions WHERE user_id = 'u-cas'; -- Expected: 0
    SELECT COUNT(*) FROM api_keys WHERE owner_id = 'u-cas'; -- Expected: 0
    SELECT COUNT(*) FROM user_roles WHERE user_id = 'u-cas'; -- Expected: 0
    ```
  - **Expected Outcome**: All child records purged automatically in a single atomic operation.

---

### 5. Index Seek Execution Verification

Verify that primary authentication queries use expected indexes.

- [x] **Test 5.1: Email Auth Lookup EXPLAIN QUERY PLAN**
  - **SQL**: `EXPLAIN QUERY PLAN SELECT * FROM users WHERE email = 'learner@padhaku.com' AND deleted_at IS NULL;`
  - **Expected Outcome**: Query plan output includes `SEARCH TABLE users USING COVERING INDEX uq_users_email (email=?)`.

- [x] **Test 5.2: Session Validation EXPLAIN QUERY PLAN**
  - **SQL**: `EXPLAIN QUERY PLAN SELECT * FROM sessions WHERE user_id = 'u-01' AND is_revoked = 0 AND expires_at > datetime('now');`
  - **Expected Outcome**: Query plan output includes `SEARCH TABLE sessions USING INDEX idx_sessions_user_status (user_id=? AND is_revoked=? AND expires_at>?)`.

---

### 6. Rollback Sequence Testing

Verify that rolling back migrations respects foreign key dependencies by dropping dependent tables first.

- [x] **Test 6.1: Teardown Order Verification**
  - **Execution**: Run teardown SQL in exact reverse migration order (`0007` down to `0001`).
  - **SQL Sequence**:
    ```sql
    DROP TABLE IF EXISTS api_keys;
    DROP TABLE IF EXISTS sessions;
    DROP TABLE IF EXISTS user_roles;
    DROP TABLE IF EXISTS role_permissions;
    DROP TABLE IF EXISTS permissions;
    DROP TABLE IF EXISTS roles;
    DROP TABLE IF EXISTS users;
    ```
  - **Expected Outcome**: All tables dropped cleanly with zero foreign key dependency violations.

---

## References

- [Identity Module Migration Guide](../migrations/identity-module.md)
- [Padhaku-Core Entity Specifications](../entities/users.md)
- [Padhaku-Core Database Blueprint](../README.md)
