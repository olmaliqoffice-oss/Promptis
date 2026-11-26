import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { eq } from 'drizzle-orm';
import { runSeed } from '../src/db/seed';
import { promptCopies, prompts, searchQueries } from '../src/db/schema';
import { StorageService } from '../src/storage/storage.service';
import { seasonsFor } from '../src/search/home.service';
import { DEFAULT_POPULAR } from '../src/search/search.service';
import { createTestApp, type TestApp } from './app';

let t: TestApp;
beforeEach(async () => {
  t = await createTestApp();
  await runSeed(t.db, t.get(StorageService));
});
afterEach(async () => t.close());

async function promptBySlug(slug: string) {
  const [p] = await t.db.select().from(prompts).where(eq(prompts.slug, slug));
  return p!;
}

describe('GET /home', () => {
  test('guest: popular for-you, trending, templates, seasonal; card shape never leaks paid bodies', async () => {
    const r = await t.http.get('/home');
    expect(r.status).toBe(200);
    expect(r.body.greetingName).toBeNull();
    expect(r.body.personalized).toBe(false);
    expect(r.body.forYou).toHaveLength(10);
    expect(r.body.trending).toHaveLength(5);
    expect(r.body.newTemplates.length).toBeGreaterThan(0);
    expect(r.body.newTemplates[0]).toEqual({
      id: expect.any(String),
      slug: expect.any(String),
      name: expect.any(String),
      category: expect.any(String),
      kind: expect.stringMatching(/^(template|ai_video)$/),
      previewUrl: expect.any(String),
      pricePer30s: expect.any(Number),
    });
    const card = r.body.forYou[0];
    expect(Object.keys(card).sort()).toEqual(
      ['author', 'bodyPreview', 'coverUrl', 'id', 'isProven', 'kind', 'priceCredits', 'proofType', 'ratingAvg', 'ratingCount', 'slug', 'title', 'usesCount'].sort(),
    );
    expect(card.author).toMatchObject({ id: expect.any(String), displayName: expect.any(String) });
    expect(card.author).toHaveProperty('avatarUrl');
    const all = [...r.body.forYou, ...r.body.trending, ...(r.body.seasonal?.items ?? [])];
    for (const c of all) if (c.kind !== 'free') expect(c.bodyPreview).toBeNull();
    expect(all.some((c: { kind: string; bodyPreview: string | null }) => c.kind === 'free' && c.bodyPreview)).toBe(true);
    expect(r.body.seasonal).toMatchObject({ key: expect.any(String), count: expect.any(Number) });
    expect(r.body.seasonal.items.length).toBeGreaterThan(0);
  });

  test('authed with niches: greeting first name and for-you from those niches first', async () => {
    const { auth } = await t.createUser({ displayName: 'Dilnoza Zokirova', niches: ['beauty'] });
    const r = await t.http.get('/home').set(auth);
    expect(r.body.greetingName).toBe('Dilnoza');
    expect(r.body.personalized).toBe(true);
    const beauty = await t.db.select({ id: prompts.id }).from(prompts).where(eq(prompts.niche, 'beauty'));
    const ids = new Set(beauty.map((b) => b.id));
    const head = r.body.forYou.slice(0, ids.size).map((c: { id: string }) => c.id);
    expect(head.every((id: string) => ids.has(id))).toBe(true);
    expect(r.body.forYou).toHaveLength(10); // topped up with popular
  });

  test('trending ranks by copies in the last 7 days', async () => {
    const target = await promptBySlug('dokon-ochilishi');
    const { userId } = await t.createUser();
    await t.db.insert(promptCopies).values([1, 2, 3].map(() => ({ userId, promptId: target.id })));
    // an old copy of another prompt does not count
    const old = await promptBySlug('menyu-taqdimoti');
    await t.db.insert(promptCopies).values(
      Array.from({ length: 5 }, () => ({ userId, promptId: old.id, createdAt: new Date(Date.now() - 10 * 86400_000) })),
    );
    const r = await t.http.get('/home');
    expect(r.body.trending[0]).toMatchObject({ id: target.id, weeklyUses: 3 });
  });

  test('seasons: navruz in March, holiday fallback always present', () => {
    expect(seasonsFor(new Date('2027-03-15T00:00:00Z')).map((s) => s.key)).toEqual(['navruz', 'holiday']);
    expect(seasonsFor(new Date('2026-12-31T00:00:00Z')).map((s) => s.key)).toEqual(['newYear', 'holiday']);
    expect(seasonsFor(new Date('2027-01-05T00:00:00Z')).map((s) => s.key)).toEqual(['newYear', 'holiday']);
    expect(seasonsFor(new Date('2026-06-01T00:00:00Z')).map((s) => s.key)).toEqual(['holiday']);
  });

  test('hidden prompts never show', async () => {
    await t.db.update(prompts).set({ status: 'hidden' });
    const r = await t.http.get('/home');
    expect(r.body.forYou).toEqual([]);
    expect(r.body.trending).toEqual([]);
    expect(r.body.seasonal).toBeNull();
  });
});

describe('GET /search', () => {
  test('finds prompts, templates and creators; guests get no history', async () => {
    const r = await t.http.get('/search').query({ q: 'tort' });
    expect(r.status).toBe(200);
    expect(r.body.q).toBe('tort');
    expect(r.body.prompts.total).toBeGreaterThanOrEqual(2);
    expect(r.body.prompts.items[0].title.toLowerCase()).toContain('tort');
    expect(r.body.recent).toEqual([]);
    expect(r.body.popular).toEqual(DEFAULT_POPULAR);

    const tpl = await t.http.get('/search').query({ q: 'multik' });
    expect(tpl.body.templates.total).toBeGreaterThan(0);

    const cr = await t.http.get('/search').query({ q: 'bakery' });
    expect(cr.body.creators.items[0]).toMatchObject({ displayName: 'Feruza Bakery', handle: 'feruza.bakery', promptsCount: expect.any(Number) });
    expect(cr.body.creators.items[0].promptsCount).toBeGreaterThan(0);
  });

  test('matches tags; wildcards are literal', async () => {
    const r = await t.http.get('/search').query({ q: "navro'z" });
    expect(r.body.prompts.total).toBeGreaterThanOrEqual(2);
    const pct = await t.http.get('/search').query({ q: '%' });
    expect(pct.body.prompts.total).toBe(0);
  });

  test('empty q returns only lists', async () => {
    const r = await t.http.get('/search');
    expect(r.status).toBe(200);
    expect(r.body.prompts).toEqual({ total: 0, items: [] });
    expect(r.body.popular.length).toBe(8);
  });

  test('recent: per user, deduped case-insensitively, newest first, last 10; clear', async () => {
    const a = await t.createUser();
    const b = await t.createUser();
    for (const q of ['tort', 'asal', 'TORT', ...Array.from({ length: 10 }, (_, i) => `q${i}`)]) {
      await t.http.get('/search').query({ q }).set(a.auth);
    }
    const r = await t.http.get('/search').set(a.auth);
    expect(r.body.recent).toHaveLength(10);
    expect(r.body.recent[0]).toBe('q9');
    expect(r.body.recent).not.toContain('asal');
    const rows = await t.db.select().from(searchQueries).where(eq(searchQueries.userId, a.userId));
    expect(rows).toHaveLength(10);
    expect((await t.http.get('/search').set(b.auth)).body.recent).toEqual([]);

    await t.http.get('/search').query({ q: 'Asal' }).set(a.auth);
    expect((await t.http.get('/search').set(a.auth)).body.recent[0]).toBe('Asal');

    expect((await t.http.delete('/search/recent').set(a.auth)).status).toBe(204);
    expect((await t.http.get('/search').set(a.auth)).body.recent).toEqual([]);
    expect((await t.http.delete('/search/recent')).status).toBe(401);
  });

  test('popular: queries by 2+ users rank first', async () => {
    const users = await Promise.all([t.createUser(), t.createUser(), t.createUser()]);
    for (const u of users) await t.http.get('/search').query({ q: 'Zargarlik' }).set(u.auth);
    await t.http.get('/search').query({ q: 'secret private thing' }).set(users[0]!.auth);
    const r = await t.http.get('/search');
    expect(r.body.popular[0]).toBe('zargarlik');
    expect(r.body.popular).not.toContain('secret private thing');
    expect(r.body.popular).toHaveLength(8);
  });

  test('q longer than 100 chars is rejected', async () => {
    const r = await t.http.get('/search').query({ q: 'x'.repeat(101) });
    expect(r.status).toBe(400);
  });
});
