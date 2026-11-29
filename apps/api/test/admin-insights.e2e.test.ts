import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { aiCalls, creditPackages, payments, promptCopies, prompts, videoProjects } from '../src/db/schema';
import { users } from '../src/db/schema';
import { eq } from 'drizzle-orm';
import { createTestApp, type TestApp } from './app';

let t: TestApp;
let admin: Awaited<ReturnType<TestApp['createUser']>>;
beforeEach(async () => {
  t = await createTestApp();
  admin = await t.createUser({ role: 'admin', displayName: 'Admin' });
});
afterEach(async () => t.close());

describe('GET /admin/insights', () => {
  it('guards: 401 anonymous, 403 non-admin, 400 bad range', async () => {
    const u = await t.createUser();
    expect((await t.http.get('/admin/insights')).status).toBe(401);
    expect((await t.http.get('/admin/insights').set(u.auth)).status).toBe(403);
    expect((await t.http.get('/admin/insights?range=bad').set(admin.auth)).status).toBe(400);
  });

  it('returns honest empty shapes without data', async () => {
    const r = await t.http.get('/admin/insights?range=7d').set(admin.auth);
    expect(r.status).toBe(200);
    expect(r.body.series).toHaveLength(7);
    expect(r.body.revenueByProvider).toEqual([]);
    expect(r.body.aiCost.errorRatePct).toBeNull();
    expect(r.body.videos.avgRenderSeconds).toBeNull();
    expect(r.body.activity.matrix).toHaveLength(7);
    expect(r.body.activity.matrix[0]).toHaveLength(24);
    expect(r.body.kpi.marginPct).toBeNull();
  });

  it('aggregates funnel, revenue, AI cost, top prompts, videos, heatmap from fixtures', async () => {
    const a = await t.createUser({ onboardedAt: new Date() });
    const b = await t.createUser({ onboardedAt: new Date() });
    await t.createUser(); // registered only
    const [pkg] = await t.db.insert(creditPackages).values({ slug: 'i1', name: 'P', credits: 10, priceUzs: 1000, priceStars: 10 }).returning();
    const [p1] = await t.db.insert(prompts).values({ title: 'Top prompt', body: 'x', type: 'image', status: 'published' }).returning();
    await t.db.insert(promptCopies).values([{ userId: a.userId, promptId: p1!.id }, { userId: b.userId, promptId: p1!.id }]);
    const done = new Date(Date.now() - 120_000);
    await t.db.insert(videoProjects).values([
      { userId: a.userId, status: 'done', createdAt: done, updatedAt: new Date() },
      { userId: b.userId, status: 'failed' },
    ]);
    await t.db.insert(payments).values([
      { userId: a.userId, provider: 'click', packageId: pkg!.id, amount: 50000, currency: 'UZS', credits: 10, status: 'paid', paidAt: new Date() },
      { userId: a.userId, provider: 'stars', packageId: pkg!.id, amount: 100, currency: 'XTR', credits: 10, status: 'paid', paidAt: new Date() },
      { userId: a.userId, provider: 'test', packageId: pkg!.id, amount: 9999, currency: 'UZS', credits: 10, status: 'paid', paidAt: new Date() },
    ]);
    await t.db.insert(aiCalls).values([
      { task: 'studio.script', capability: 'text', provider: 'openai', model: 'm', unitType: 'tokens', costUsd: 0.5, latencyMs: 10, ok: true },
      { task: 'studio.script', capability: 'text', provider: 'openai', model: 'm', unitType: 'tokens', costUsd: 0.25, latencyMs: 10, ok: false },
    ]);
    const r = await t.http.get('/admin/insights?range=30d').set(admin.auth);
    expect(r.status).toBe(200);
    const b2 = r.body;
    expect(b2.funnel.map((s: { count: number }) => s.count)).toEqual([4, 2, 2, 2, 1]);
    expect(b2.funnel[1].pctOfPrev).toBe(50);
    expect(b2.revenueByProvider.map((x: { provider: string }) => x.provider)).toContain('test'); // channel breakdown shows test; KPI revenue excludes it
    expect(b2.kpi.revenueUzs).toBe(50000 + Math.round(100 * 0.013 * 12700));
    const click = b2.revenueByProvider.find((x: { provider: string }) => x.provider === 'click');
    expect(click.uzs).toBe(50000);
    const stars = b2.revenueByProvider.find((x: { provider: string }) => x.provider === 'stars');
    expect(stars.uzs).toBe(Math.round(100 * 0.013 * 12700));
    expect(b2.revenueByProduct.items[0].product).toBe('packages');
    expect(b2.aiCost.byTask[0]).toMatchObject({ task: 'studio.script', calls: 2, errors: 1, errorRatePct: 50 });
    expect(b2.aiCost.totalUsd).toBeCloseTo(0.75);
    expect(b2.topPrompts[0]).toMatchObject({ title: 'Top prompt', copies: 2, purchases: 0 });
    expect(b2.videos.byStatus).toEqual(expect.arrayContaining([{ status: 'done', count: 1 }, { status: 'failed', count: 1 }]));
    expect(b2.videos.avgRenderSeconds).toBeGreaterThanOrEqual(119);
    expect(b2.activity.total).toBe(4);
    expect(b2.kpi.newUsers).toBe(4);
    expect(b2.kpi.videosDone).toBe(1);
    expect(b2.kpi.marginPct).toBeGreaterThan(0);
    expect(b2.agents.length).toBeGreaterThan(0);
  });

  it('puts previous-period users into kpi.prev, not the current period', async () => {
    const old = await t.createUser();
    await t.db.update(users).set({ createdAt: new Date(Date.now() - 10 * 86_400_000) }).where(eq(users.id, old.userId));
    const r = await t.http.get('/admin/insights?range=7d').set(admin.auth);
    expect(r.body.kpi.prev.newUsers).toBe(1);
    expect(r.body.kpi.newUsers).toBe(1); // only admin created now
  });
});
