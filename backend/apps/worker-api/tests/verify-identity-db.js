import { execSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const projectRoot = join(__dirname, '..');

console.log('=== Starting Identity Module Database Verification ===\n');

function runSQL(cmd) {
  try {
    // Flatten any multiline commands to a single line to prevent Windows command line parsing issues
    const flatCmd = cmd.replace(/\s+/g, ' ').trim();
    const stdout = execSync(
      `npx wrangler d1 execute padhaku-db --local --command="${flatCmd.replace(/"/g, '\\"')}"`,
      { cwd: projectRoot, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] },
    );
    return { success: true, stdout };
  } catch (error) {
    return { success: false, stdout: error.stdout || '', stderr: error.stderr || '' };
  }
}

let allPassed = true;

// Pre-checks: Ensure database is migrated and seeded at the start of the run (self-healing)
console.log('Initializing database state (self-healing)...');
try {
  execSync('npx wrangler d1 migrations apply padhaku-db --local', {
    cwd: projectRoot,
    stdio: 'ignore',
  });
  execSync('npx wrangler d1 execute padhaku-db --local --file=../../../seed/0001_roles.sql', {
    cwd: projectRoot,
    stdio: 'ignore',
  });
  execSync('npx wrangler d1 execute padhaku-db --local --file=../../../seed/0002_permissions.sql', {
    cwd: projectRoot,
    stdio: 'ignore',
  });
  execSync('npx wrangler d1 execute padhaku-db --local --file=../../../seed/0003_admin_role.sql', {
    cwd: projectRoot,
    stdio: 'ignore',
  });
  console.log('Database initialization completed.\n');
} catch (err) {
  console.warn('Initial migration/seeding warning:', err.message);
}

function assertTest(name, sql, expectedSuccess, errorSnippet = '') {
  console.log(`Running: ${name}...`);
  const res = runSQL(sql);

  if (expectedSuccess) {
    if (res.success) {
      console.log('  ✅ PASSED');
      return true;
    }
    console.error('  ❌ FAILED (Expected success, but query failed)');
    console.error(`  Error output:\n${res.stderr}`);
    allPassed = false;
    return false;
  }
  if (!res.success) {
    const combinedOutput = `${res.stdout}\n${res.stderr}`.toLowerCase();
    if (combinedOutput.includes(errorSnippet.toLowerCase())) {
      console.log(`  ✅ PASSED (Failed as expected with: "${errorSnippet}")`);
      return true;
    }
    console.error(
      `  ❌ FAILED (Failed as expected, but error didn't match snippet: "${errorSnippet}")`,
    );
    console.error(`  Actual Error:\n${res.stderr}\n${res.stdout}`);
    allPassed = false;
    return false;
  }
  console.error('  ❌ FAILED (Expected query to fail, but it succeeded!)');
  allPassed = false;
  return false;
}

// 0. Clean up previous test runs to ensure idempotency
console.log('Cleaning up previous test data...');
runSQL("DELETE FROM users WHERE id LIKE 'u-test-%' OR id IN ('u-01', 'u-02', 'u-cas');");
runSQL("DELETE FROM sessions WHERE id LIKE 's-test-%' OR id IN ('s-cas');");
runSQL("DELETE FROM api_keys WHERE id IN ('k-cas');");
runSQL("DELETE FROM user_roles WHERE user_id = 'u-cas';");
runSQL("DELETE FROM roles WHERE slug = 'test-role';");
console.log('Cleanup completed.\n');

// 1. Table existence check
console.log('--- Category 1: Table Existence ---');
const tablesCheckSql = `
  SELECT name FROM sqlite_master 
  WHERE type='table' 
    AND name IN ('users', 'roles', 'permissions', 'role_permissions', 'user_roles', 'sessions', 'api_keys');
`;
const checkTables = runSQL(tablesCheckSql);
if (checkTables.success) {
  try {
    const rawJson = checkTables.stdout.substring(checkTables.stdout.indexOf('['));
    const parsed = JSON.parse(rawJson);
    const tableNames = parsed[0].results.map((r) => r.name);
    const expected = [
      'users',
      'roles',
      'permissions',
      'role_permissions',
      'user_roles',
      'sessions',
      'api_keys',
    ];
    const missing = expected.filter((t) => !tableNames.includes(t));

    if (missing.length === 0) {
      console.log(`  ✅ PASSED (All 7 tables exist: ${expected.join(', ')})`);
    } else {
      console.error(`  ❌ FAILED (Missing tables: ${missing.join(', ')})`);
      allPassed = false;
    }
  } catch (_err) {
    console.error('  ❌ FAILED (Could not parse tables list JSON)');
    console.error(checkTables.stdout);
    allPassed = false;
  }
} else {
  console.error('  ❌ FAILED (Could not query sqlite_master)');
  allPassed = false;
}
console.log('');

// 2. Constraints checks
console.log('--- Category 2: Constraints (CHECK, NOT NULL, DEFAULT) ---');

assertTest(
  'Test 2.1: User Status CHECK Constraint',
  "INSERT INTO users (id, email, full_name, status) VALUES ('u-test-01', 'test@padhaku.com', 'Test User', 'invalid_state');",
  false,
  'CHECK constraint failed',
);

assertTest(
  'Test 2.2: Session Device Type CHECK Constraint',
  "INSERT INTO sessions (id, user_id, refresh_token_hash, device_type, expires_at) VALUES ('s-test-01', 'u-test-01', 'hash123', 'smart_tv', datetime('now', '+7 days'));",
  false,
  'CHECK constraint failed',
);

assertTest(
  'Test 2.3: Boolean Flags CHECK Constraint',
  "INSERT INTO roles (id, name, slug, is_system) VALUES ('role-test-01', 'Test Role', 'test-role', 2);",
  false,
  'CHECK constraint failed',
);
console.log('');

// 3. Duplicate Prevention & Partial Unique Index Verification
console.log('--- Category 3: Duplicate Prevention & Partial Unique Indexes ---');

// Insert first user
runSQL(
  "INSERT INTO users (id, email, full_name) VALUES ('u-01', 'learner@padhaku.com', 'Learner One');",
);

assertTest(
  'Test 3.1: Active Email Duplicate Block',
  "INSERT INTO users (id, email, full_name) VALUES ('u-02', 'learner@padhaku.com', 'Learner Two');",
  false,
  'UNIQUE constraint failed: users.email',
);

// Soft delete u-01
console.log('Soft deleting u-01...');
runSQL("UPDATE users SET deleted_at = datetime('now') WHERE id = 'u-01';");

assertTest(
  'Test 3.2: Re-registration After Soft Delete',
  "INSERT INTO users (id, email, full_name) VALUES ('u-02', 'learner@padhaku.com', 'Learner Two');",
  true,
);

assertTest(
  'Test 3.3: Role Slug Uniqueness',
  "INSERT INTO roles (id, name, slug) VALUES ('role-test-dup', 'Super Admin Duplicate', 'super_admin');",
  false,
  'UNIQUE constraint failed: roles.slug',
);
console.log('');

// 4. Foreign Key & Cascade Delete Verification
console.log('--- Category 4: Foreign Key & Cascade Delete ---');

// Set up cascade parent user and child entries
runSQL("INSERT INTO users (id, email, full_name) VALUES ('u-cas', 'cas@padhaku.com', 'Cas User');");
runSQL(
  "INSERT INTO sessions (id, user_id, refresh_token_hash, expires_at) VALUES ('s-cas', 'u-cas', 'hash_cas', datetime('now', '+1 hour'));",
);
runSQL(
  "INSERT INTO api_keys (id, owner_id, name, key_prefix, key_hash) VALUES ('k-cas', 'u-cas', 'Key', 'pk_', 'hash_cas');",
);
runSQL(
  "INSERT INTO user_roles (user_id, role_id) VALUES ('u-cas', 'role-0001-4372-a567-0e02b2c3d001');",
);

// Perform deletion
console.log('Deleting parent user u-cas...');
runSQL("DELETE FROM users WHERE id = 'u-cas';");

// Verify cascades
const checkSessions = runSQL("SELECT COUNT(*) as count FROM sessions WHERE user_id = 'u-cas';");
const checkKeys = runSQL("SELECT COUNT(*) as count FROM api_keys WHERE owner_id = 'u-cas';");
const checkUserRoles = runSQL("SELECT COUNT(*) as count FROM user_roles WHERE user_id = 'u-cas';");

try {
  const parseCount = (stdout) => {
    const rawJson = stdout.substring(stdout.indexOf('['));
    const parsed = JSON.parse(rawJson);
    return parsed[0].results[0].count;
  };

  const sessionsCount = parseCount(checkSessions.stdout);
  const keysCount = parseCount(checkKeys.stdout);
  const userRolesCount = parseCount(checkUserRoles.stdout);

  if (sessionsCount === 0 && keysCount === 0 && userRolesCount === 0) {
    console.log('  ✅ PASSED (Sessions, API keys, and user roles were cascade deleted)');
  } else {
    console.error(
      `  ❌ FAILED (Orphaned records found: sessions=${sessionsCount}, api_keys=${keysCount}, user_roles=${userRolesCount})`,
    );
    allPassed = false;
  }
} catch (_err) {
  console.error('  ❌ FAILED (Could not verify cascade deletes results)');
  allPassed = false;
}
console.log('');

// 5. Index Seek Execution Verification
console.log('--- Category 5: Index Seek Execution (EXPLAIN QUERY PLAN) ---');

assertTest(
  'Test 5.1: Email Auth Lookup EXPLAIN QUERY PLAN',
  "EXPLAIN QUERY PLAN SELECT * FROM users WHERE email = 'learner@padhaku.com' AND deleted_at IS NULL;",
  true,
);
const explain1 = runSQL(
  "EXPLAIN QUERY PLAN SELECT * FROM users WHERE email = 'learner@padhaku.com' AND deleted_at IS NULL;",
);
if (explain1.success && explain1.stdout.toLowerCase().includes('index uq_users_email')) {
  console.log('  ✅ PASSED (Uses index uq_users_email)');
} else {
  console.error('  ❌ FAILED (Did not use index uq_users_email)');
  console.error(explain1.stdout);
  allPassed = false;
}

assertTest(
  'Test 5.2: Session Validation EXPLAIN QUERY PLAN',
  "EXPLAIN QUERY PLAN SELECT * FROM sessions WHERE user_id = 'u-02' AND is_revoked = 0 AND expires_at > datetime('now');",
  true,
);
const explain2 = runSQL(
  "EXPLAIN QUERY PLAN SELECT * FROM sessions WHERE user_id = 'u-02' AND is_revoked = 0 AND expires_at > datetime('now');",
);
if (explain2.success && explain2.stdout.toLowerCase().includes('index idx_sessions_user_status')) {
  console.log('  ✅ PASSED (Uses composite index idx_sessions_user_status)');
} else {
  console.error('  ❌ FAILED (Did not use index idx_sessions_user_status)');
  console.error(explain2.stdout);
  allPassed = false;
}
console.log('');

// 6. Rollback testing
console.log('--- Category 6: Complete Migration Teardown and Re-apply ---');
const teardownSQL = `
  DROP TABLE IF EXISTS stream_sessions;
  DROP TABLE IF EXISTS system_alerts;
  DROP TABLE IF EXISTS health_snapshots;
  DROP TABLE IF EXISTS error_logs;
  DROP TABLE IF EXISTS worker_logs;
  DROP TABLE IF EXISTS analytics_monthly;
  DROP TABLE IF EXISTS analytics_weekly;
  DROP TABLE IF EXISTS analytics_daily;
  DROP TABLE IF EXISTS analytics_events;
  DROP TABLE IF EXISTS email_logs;
  DROP TABLE IF EXISTS notification_preferences;
  DROP TABLE IF EXISTS notifications;
  DROP TABLE IF EXISTS teacher_class_analytics;
  DROP TABLE IF EXISTS student_badges;
  DROP TABLE IF EXISTS student_achievements;
  DROP TABLE IF EXISTS student_gamification_profiles;
  DROP TABLE IF EXISTS room_participants;
  DROP TABLE IF EXISTS quiz_rooms;

  DROP TABLE IF EXISTS student_ai_feedback;
  DROP TABLE IF EXISTS student_ai_sessions;
  DROP TABLE IF EXISTS student_revision_history;
  DROP TABLE IF EXISTS student_mastery_scores;
  DROP TABLE IF EXISTS student_learning_gaps;
  DROP TABLE IF EXISTS student_chat_history;
  DROP TABLE IF EXISTS student_doubt_history;
  DROP TABLE IF EXISTS student_recommendations;
  DROP TABLE IF EXISTS student_study_plans;
  DROP TABLE IF EXISTS student_learning_goals;
  DROP TABLE IF EXISTS student_learning_profiles;
  DROP TABLE IF EXISTS student_ai_memory;

  DROP TABLE IF EXISTS student_quiz_analytics;
  DROP TABLE IF EXISTS student_knowledge_profiles;
  DROP TABLE IF EXISTS question_knowledge_edges;
  DROP TABLE IF EXISTS question_knowledge_nodes;
  DROP TABLE IF EXISTS pyq_analytics;
  DROP TABLE IF EXISTS pyq_extracted_questions;
  DROP TABLE IF EXISTS pyq_papers;

  DROP TABLE IF EXISTS ai_generated_assets;
  DROP TABLE IF EXISTS pyq_analyses;
  DROP TABLE IF EXISTS ai_analyses;
  DROP TABLE IF EXISTS extracted_contents;
  DROP TABLE IF EXISTS intelligence_jobs;

  DROP TABLE IF EXISTS student_badge_unlocks;
  DROP TABLE IF EXISTS student_activity_logs;
  DROP TABLE IF EXISTS student_notifications;
  DROP TABLE IF EXISTS student_certificates;
  DROP TABLE IF EXISTS student_gamification;
  DROP TABLE IF EXISTS student_planner_goals;
  DROP TABLE IF EXISTS student_bookmarks;
  DROP TABLE IF EXISTS student_downloads;
  DROP TABLE IF EXISTS student_settings;
  DROP TABLE IF EXISTS student_notes;
  DROP TABLE IF EXISTS student_daily_challenges;
  DROP TABLE IF EXISTS student_progress;
  DROP TABLE IF EXISTS student_file_library;
  DROP TABLE IF EXISTS student_academic_profiles;
  DROP TABLE IF EXISTS student_enrollments;
  DROP TABLE IF EXISTS student_profiles;
  
  DROP TABLE IF EXISTS teacher_communications;
  DROP TABLE IF EXISTS teacher_calendar_events;
  DROP TABLE IF EXISTS teacher_files;
  DROP TABLE IF EXISTS teacher_notifications;
  DROP TABLE IF EXISTS teacher_settings;
  DROP TABLE IF EXISTS teacher_classes;
  DROP TABLE IF EXISTS teachers;
  
  DROP TABLE IF EXISTS review_queue;
  DROP TABLE IF EXISTS notes;
  
  DROP TABLE IF EXISTS question_options;
  DROP TABLE IF EXISTS quiz_attempt_responses;
  DROP TABLE IF EXISTS quiz_results;
  DROP TABLE IF EXISTS quiz_attempts;
  DROP TABLE IF EXISTS quiz_questions;
  DROP TABLE IF EXISTS quizzes;
  
  DROP TABLE IF EXISTS assignment_submission_rubric_scores;
  DROP TABLE IF EXISTS assignment_grades;
  DROP TABLE IF EXISTS assignment_submissions;
  DROP TABLE IF EXISTS assignment_rubrics;
  DROP TABLE IF EXISTS assignments;
  
  DROP TABLE IF EXISTS content_versions;
  DROP TABLE IF EXISTS content_relationships;
  DROP TABLE IF EXISTS content_items;
  
  DROP TABLE IF EXISTS storage_signed_tokens;
  DROP TABLE IF EXISTS storage_assets;
  
  DROP TABLE IF EXISTS user_platforms;
  DROP TABLE IF EXISTS user_organizations;
  DROP TABLE IF EXISTS platform_settings;
  DROP TABLE IF EXISTS platform_branding;
  DROP TABLE IF EXISTS feature_flags;
  
  DROP TABLE IF EXISTS subjects;
  DROP TABLE IF EXISTS semesters;
  DROP TABLE IF EXISTS branches;
  DROP TABLE IF EXISTS departments;
  DROP TABLE IF EXISTS colleges;
  DROP TABLE IF EXISTS universities;
  
  DROP TABLE IF EXISTS organizations;
  DROP TABLE IF EXISTS platforms;
  
  DROP TABLE IF EXISTS api_keys;
  DROP TABLE IF EXISTS sessions;
  DROP TABLE IF EXISTS user_roles;
  DROP TABLE IF EXISTS role_permissions;
  DROP TABLE IF EXISTS users;
  DROP TABLE IF EXISTS roles;
  DROP TABLE IF EXISTS permissions;
  
  DROP TABLE IF EXISTS search_index;
  DROP TABLE IF EXISTS search_query_logs;
  DROP TABLE IF EXISTS search_keywords;
  DROP TABLE IF EXISTS test_tbl;
  
  DROP TABLE IF EXISTS d1_migrations;
  DROP TABLE IF EXISTS _cf_D1_migrations;
`;
const teardownRes = runSQL(teardownSQL);
if (teardownRes.success) {
  console.log('  ✅ TORN DOWN SUCCESSFULLY');
} else {
  console.error('  ❌ TEARDOWN FAILED');
  console.error(teardownRes.stderr);
  allPassed = false;
}

console.log('Re-applying migrations to restore database...');
try {
  execSync('npx wrangler d1 migrations apply padhaku-db --local', {
    cwd: projectRoot,
    stdio: 'inherit',
  });
  console.log('Re-applying seed files...');
  execSync('npx wrangler d1 execute padhaku-db --local --file=../../../seed/0001_roles.sql', {
    cwd: projectRoot,
    stdio: 'inherit',
  });
  execSync('npx wrangler d1 execute padhaku-db --local --file=../../../seed/0002_permissions.sql', {
    cwd: projectRoot,
    stdio: 'inherit',
  });
  execSync('npx wrangler d1 execute padhaku-db --local --file=../../../seed/0003_admin_role.sql', {
    cwd: projectRoot,
    stdio: 'inherit',
  });
  console.log('  ✅ RESTORED SUCCESSFULLY');
} catch (_err) {
  console.error('  ❌ RESTORE FAILED');
  allPassed = false;
}

console.log('\n======================================================');
if (allPassed) {
  console.log('🎉 ALL DATABASE VERIFICATION TESTS PASSED SUCCESSFULLY! 🎉');
  process.exit(0);
} else {
  console.error('❌ SOME DATABASE VERIFICATION TESTS FAILED. ❌');
  process.exit(1);
}
