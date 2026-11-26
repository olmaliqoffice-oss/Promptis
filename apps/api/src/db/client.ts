import { mkdirSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { drizzle as drizzlePg } from 'drizzle-orm/node-postgres';
import type { PgDatabase, PgQueryResultHKT } from 'drizzle-orm/pg-core';
import pg from 'pg';
import * as schema from './schema';

export type Db = PgDatabase<PgQueryResultHKT, typeof schema>;

/**
 * undefined or `pglite:<dir>` -> PGlite (in-memory when no dir); anything else -> node-postgres.
 */
export function createDb(url?: string): Db {
  if (url === undefined || url.startsWith('pglite:')) {
    const dir = url?.slice('pglite:'.length);
    // PGlite creates only the last path level, so ensure parents exist.
    if (dir) mkdirSync(dir, { recursive: true });
    return drizzlePglite(new PGlite(dir || undefined), { schema }) as unknown as Db;
  }
  return drizzlePg(new pg.Pool({ connectionString: url }), { schema }) as unknown as Db;
}
