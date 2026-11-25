import { sql } from 'drizzle-orm';
import { createDb, type Db } from '../src/db/client';
import { runMigrations } from '../src/db/migrate';

let pgDb: Db | undefined;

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
  await pgDb.execute(sql`truncate table credit_holds, ledger_entries, auth_identities, users cascade`);
  return pgDb;
}
