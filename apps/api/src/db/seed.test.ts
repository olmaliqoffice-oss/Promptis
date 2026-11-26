import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { count, eq } from 'drizzle-orm';
import { describe, expect, test } from 'vitest';
import { createTestDb } from '../../test/db';
import { StorageService } from '../storage/storage.service';
import { creditPackages, plans, promoCodes, promptProofs, prompts, templates, users, voices } from './schema';
import { isDbEmpty, runSeed } from './seed';

describe('seed', () => {
  test('creates demo data, is idempotent, and copies Stitch images', async () => {
    const db = await createTestDb();
    const storage = new StorageService(mkdtempSync(join(tmpdir(), 'promtis-seed-')), 'http://api.test');
    expect(await isDbEmpty(db)).toBe(true);

    const first = await runSeed(db, storage);
    expect(first.prompts).toBeGreaterThanOrEqual(20);
    expect(await isDbEmpty(db)).toBe(false);

    const second = await runSeed(db, storage);
    expect(second.prompts).toBe(0);

    const n = async (t: Parameters<typeof db.select>[0] extends never ? never : any) => (await db.select({ n: count() }).from(t))[0]!.n;
    expect(await n(prompts)).toBe(first.prompts);
    expect(await n(templates)).toBe(12);
    expect(await n(voices)).toBe(12);
    expect(await n(creditPackages)).toBe(3);
    expect(await n(plans)).toBe(4);
    expect(await n(promoCodes)).toBe(1);

    const kinds = await db.selectDistinct({ k: prompts.kind }).from(prompts);
    expect(kinds.map((k) => k.k).sort()).toEqual(['closed_recipe', 'free', 'open_paid']);
    const tpl = await db.selectDistinct({ k: templates.kind }).from(templates);
    expect(tpl).toHaveLength(2);

    const [asal] = await db.select().from(prompts).where(eq(prompts.slug, 'asal-reklamasi-3d-aylanish'));
    expect(asal).toMatchObject({ kind: 'open_paid', priceCredits: 40, status: 'published' });
    const proofs = await db.select().from(promptProofs).where(eq(promptProofs.promptId, asal!.id));
    expect(proofs.length).toBeGreaterThanOrEqual(3);
    const key = storage.keyFromUrl(proofs[0]!.mediaUrl)!;
    expect(storage.exists(key)).toBe(true);

    const [admin] = await db.select().from(users).where(eq(users.role, 'admin'));
    expect(admin!.displayName).toBe('Admin');
  });
});
