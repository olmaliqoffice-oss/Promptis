import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { PGlite } from '@electric-sql/pglite';
import { describe, expect, it } from 'vitest';
import { createDb } from './client';
import { runMigrations } from './migrate';

describe('createDb pglite', () => {
  it('creates missing parent directories', async () => {
    const base = mkdtempSync(join(tmpdir(), 'promtis-pglite-'));
    const db = createDb(`pglite:${join(base, 'a', 'b')}`);
    try {
      await expect(runMigrations(db)).resolves.not.toThrow();
    } finally {
      await (db as unknown as { $client: PGlite }).$client.close();
      rmSync(base, { recursive: true, force: true, maxRetries: 5 });
    }
  });
});
