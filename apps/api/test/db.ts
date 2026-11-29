import { sql } from 'drizzle-orm';
import { createDb, type Db } from '../src/db/client';
import { runMigrations } from '../src/db/migrate';

let pgDb: Db | undefined;

/** Every table, for per-test truncation on a shared real Postgres. Add new tables here. */
export const ALL_TABLES = [
  'secretary_briefs',
  'approvals',
  'agent_reports',
  'agent_runs',
  'agents',
  'ai_calls',
  'audit_log',
  'system_prompts',
  'jobs',
  'notifications',
  'search_queries',
  'prompt_reviews',
  'support_requests',
  'user_settings',
  'creator_earnings',
  'payouts',
  'creator_profiles',
  'content_plan_items',
  'assistant_messages',
  'brand_profiles',
  'video_projects',
  'music_tracks',
  'voices',
  'templates',
  'reports',
  'comments',
  'prompt_saves',
  'prompt_purchases',
  'prompt_copies',
  'prompt_proofs',
  'prompts',
  'promo_redemptions',
  'promo_codes',
  'subscriptions',
  'payments',
  'plans',
  'credit_packages',
  'credit_holds',
  'ledger_entries',
  'auth_identities',
  'users',
];

/**
 * Default: fresh in-memory PGlite with migrations applied.
 * With TEST_DATABASE_URL set: a shared real-Postgres connection, migrated once and truncated per call.
 */
export async function createTestDb(): Promise<Db> {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) {
    const db = createDb();
    await runMigrations(db);
    return db;
  }
  if (!pgDb) {
    pgDb = createDb(url);
    await runMigrations(pgDb);
  }
  await pgDb.execute(sql.raw(`truncate table ${ALL_TABLES.join(', ')} cascade`));
  return pgDb;
}
