import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/pglite/migrator';
import type { PgliteDatabase } from 'drizzle-orm/pglite';
import type { Db } from './client';

export const migrationsFolder = fileURLToPath(new URL('../../drizzle', import.meta.url));

/**
 * Both the pglite and node-postgres migrators delegate to the same dialect migration,
 * so the pglite entry point is used for either driver.
 */
export async function runMigrations(db: Db): Promise<void> {
  await migrate(db as unknown as PgliteDatabase, { migrationsFolder });
}
