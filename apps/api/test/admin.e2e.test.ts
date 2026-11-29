import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AdminActionsService } from '../src/admin/admin-actions.service';
import { auditLog, comments, creatorEarnings, ledgerEntries, payments, payouts, prompts, reports, videoProjects, creditPackages, userSettings } from '../src/db/schema';
import { createTestApp, type TestApp } from './app';

let t: TestApp;
let admin: Awaited<ReturnType<TestApp['createUser']>>;
beforeEach(async () => {
  t = await createTestApp();
  admin = await t.createUser({ role: 'admin', displayName: 'Admin' });
});
afterEach(async () => t.close());

const balance = async (userId: string) =>
  (await t.db.select().from(ledgerEntries).where(eq(ledgerEntries.userId, userId))).reduce((a, r) => a + r.amount, 0);

describe('guards', () => {
  it('rejects anonymous (401) and non-admins (403) on every route', async () => {
    const u = await t.createUser();
    for (const p of ['/admin/metrics', '/admin/users', '/admin/payments', '/admin/payouts', '/admin/moderation', '/admin/catalog/voices', '/admin/audit']) {
      expect((await t.http.get(p)).status).toBe(401);
      expect((await t.http.get(p).set(u.auth)).status).toBe(403);
    }
    expect((await t.http.post(`/admin/users/${u.userId}/block`).set(u.auth).send({})).status).toBe(403);
  });
});

describe('metrics', () => {
  it('aggregates today / series with Tashkent day boundary', async () => {
    const u = await t.createUser();
    const [pkg] = await t.db.insert(creditPackages).values({ slug: 'p1', name: 'P', credits: 100, bonusCredits: 10, priceUzs: 50000, priceStars: 50 }).returning();
    const now = new Date();
    await t.db.insert(payments).values([
      { userId: u.userId, provider: 'click', packageId: pkg!.id, amount: 50000, currency: 'UZS', credits: 100, bonusCredits: 10, status: 'paid', paidAt: now },
      { userId: u.userId, provider: 'stars', packageId: pkg!.id, amount: 50, currency: 'XTR', credits: 100, bonusCredits: 0, status: 'paid', paidAt: now },
      { userId: u.userId, provider: 'click', packageId: pkg!.id, amount: 99999, currency: 'UZS', credits: 1, status: 'pending' },
    ]);
    await t.db.insert(videoProjects).values([{ userId: u.userId, status: 'done' }, { userId: u.userId, status: 'failed' }]);
    const r = await t.http.get('/admin/metrics?range=7d').set(admin.auth);
    expect(r.status).toBe(200);
    expect(r.body.series).toHaveLength(7);
    expect(r.body.newUsers).toBe(2);
    expect(r.body.videos).toEqual({ done: 1, failed: 1 });
    expect(r.body.revenue).toEqual({ uzs: 50000, stars: 50, creditsSold: 210 });
    expect(r.body.activeUsers).toBe(1);
    expect(typeof r.body.aiCostUsd).toBe('number');
    expect(r.body.grossMarginPct).toBeGreaterThan(0);
    const today = await t.http.get('/admin/metrics').set(admin.auth);
    expect(today.body.series).toHaveLength(1);
    expect((await t.http.get('/admin/metrics?range=bad').set(admin.auth)).status).toBe(400);
  });

  it('buckets a late-evening Tashkent payment into that Tashkent day', async () => {
    const u = await t.createUser();
    const [pkg] = await t.db.insert(creditPackages).values({ slug: 'p2', name: 'P', credits: 1, priceUzs: 1, priceStars: 1 }).returning();
    const d = new Date(Date.now() + 5 * 3600e3);
    d.setUTCHours(0, 0, 0, 0);
    const tashkentToday = d.getTime() - 5 * 3600e3; // UTC instant of today's Tashkent midnight
    const paidAt = new Date(tashkentToday - 3600e3 * 3.5);
    await t.db.insert(payments).values({ userId: u.userId, provider: 'click', packageId: pkg!.id, amount: 777, currency: 'UZS', credits: 1, status: 'paid', paidAt });
    const r = await t.http.get('/admin/metrics?range=7d').set(admin.auth);
    const yesterday = r.body.series[5];
    expect(yesterday.revenueUzs).toBe(777);
    expect(r.body.series[6].revenueUzs).toBe(0);
  });
});

describe('users + credits + block', () => {
  it('searches and shows detail', async () => {
    const u = await t.createUser({ displayName: 'Dilnoza Karimova' });
    const l = await t.http.get('/admin/users?q=dilno').set(admin.auth);
    expect(l.body.items.map((x: { id: string }) => x.id)).toEqual([u.userId]);
    const d = await t.http.get(`/admin/users/${u.userId}`).set(admin.auth);
    expect(d.body).toMatchObject({ id: u.userId, blocked: false, balance: { cash: 0, bonus: 0 } });
    expect((await t.http.get('/admin/users/00000000-0000-4000-8000-000000000000').set(admin.auth)).status).toBe(404);
  });

  it('adjusts credits (+/-), requires reason, never goes negative, idempotent, audited', async () => {
    const u = await t.createUser();
    const url = `/admin/users/${u.userId}/credits`;
    expect((await t.http.post(url).set(admin.auth).send({ amount: 50 })).status).toBe(400);
    expect((await t.http.post(url).set(admin.auth).send({ amount: 0, reason: 'nothing' })).status).toBe(400);
    const a = await t.http.post(url).set(admin.auth).send({ amount: 100, reason: 'kompensatsiya', requestId: 'r1' });
    expect(a.status).toBe(200);
    expect(a.body.ok).toBe(true);
    await t.http.post(url).set(admin.auth).send({ amount: 100, reason: 'kompensatsiya', requestId: 'r1' });
    expect(await balance(u.userId)).toBe(100);
    expect((await t.http.post(url).set(admin.auth).send({ amount: -30, reason: 'xato' })).status).toBe(200);
    expect(await balance(u.userId)).toBe(70);
    const over = await t.http.post(url).set(admin.auth).send({ amount: -500, reason: 'xato' });
    expect(over.status).toBe(409);
    expect(await balance(u.userId)).toBe(70);
    const logs = await t.db.select().from(auditLog).where(eq(auditLog.action, 'user.credit_adjust'));
    expect(logs).toHaveLength(2);
    expect(logs[0]!.actorId).toBe(admin.userId);
    expect(logs.find((l) => l.data.amount === 100)!.data).toMatchObject({ pot: 'bonus', before: { bonus: 0 }, after: { bonus: 100 }, reason: 'kompensatsiya' });
  });

  it('gifts go to the bonus pot by default (not spendable on the marketplace); cash only when explicit (refund)', async () => {
    const u = await t.createUser();
    const url = `/admin/users/${u.userId}/credits`;
    await t.http.post(url).set(admin.auth).send({ amount: 40, reason: 'sovga' });
    await t.http.post(url).set(admin.auth).send({ amount: 25, reason: 'texnik xato qaytarish', pot: 'cash' });
    const rows = await t.db.select().from(ledgerEntries).where(eq(ledgerEntries.userId, u.userId));
    expect(rows.filter((r) => r.pot === 'bonus').reduce((a, r) => a + r.amount, 0)).toBe(40);
    expect(rows.filter((r) => r.pot === 'cash').reduce((a, r) => a + r.amount, 0)).toBe(25);
    expect((await t.http.post(url).set(admin.auth).send({ amount: -30, reason: 'xato', pot: 'cash' })).status).toBe(409);
    expect((await t.http.post(url).set(admin.auth).send({ amount: 5, reason: 'xato', pot: 'gold' })).status).toBe(400);
  });

  it('blocks and unblocks; blocked user gets 401; admins cannot be blocked', async () => {
    const u = await t.createUser();
    expect((await t.http.get('/me').set(u.auth)).status).not.toBe(401);
    expect((await t.http.post(`/admin/users/${u.userId}/block`).set(admin.auth).send({ reason: 'spam' })).status).toBe(200);
    expect((await t.http.get('/me').set(u.auth)).status).toBe(401);
    expect((await t.http.get(`/admin/users/${u.userId}`).set(admin.auth)).body.blocked).toBe(true);
    await t.http.post(`/admin/users/${u.userId}/block`).set(admin.auth).send({});
    expect(await t.db.select().from(auditLog).where(eq(auditLog.action, 'user.block'))).toHaveLength(1);
    expect((await t.http.post(`/admin/users/${u.userId}/unblock`).set(admin.auth).send({})).status).toBe(200);
    expect((await t.http.get('/me').set(u.auth)).status).not.toBe(401);
    expect((await t.db.select().from(userSettings).where(eq(userSettings.userId, u.userId)))[0]!.deletedAt).toBeNull();
    expect((await t.http.post(`/admin/users/${admin.userId}/block`).set(admin.auth).send({})).status).toBe(409);
  });
});

describe('payouts', () => {
  async function requested() {
    const c = await t.createUser();
    const [p] = await t.db.insert(payouts).values({ creatorId: c.userId, amount: 500, method: 'card', details: '8600123456784417' }).returning();
    await t.db.insert(creatorEarnings).values({ creatorId: c.userId, refId: 'x1', gross: 500, sharePct: 100, amount: 500, status: 'withdrawn', availableAt: new Date(), payoutId: p!.id });
    return { c, p: p! };
  }

  it('lists masked, approves (idempotent) and rejects returning earnings', async () => {
    const { p } = await requested();
    const l = await t.http.get('/admin/payouts?status=requested').set(admin.auth);
    expect(l.body.items[0].details).not.toContain('86001234');
    expect((await t.http.post(`/admin/payouts/${p.id}/approve`).set(admin.auth)).status).toBe(200);
    expect((await t.http.post(`/admin/payouts/${p.id}/approve`).set(admin.auth)).status).toBe(200);
    expect((await t.db.select().from(payouts).where(eq(payouts.id, p.id)))[0]!.status).toBe('approved');
    expect((await t.http.post(`/admin/payouts/${p.id}/reject`).set(admin.auth).send({})).status).toBe(400);
    expect((await t.http.post(`/admin/payouts/${p.id}/reject`).set(admin.auth).send({ reason: 'karta xato' })).status).toBe(200);
    expect((await t.db.select().from(creatorEarnings).where(eq(creatorEarnings.payoutId, p.id)))).toHaveLength(0);
    expect((await t.db.select().from(creatorEarnings))[0]!.status).toBe('available');
    expect((await t.db.select().from(auditLog).where(eq(auditLog.targetType, 'payout'))).length).toBeGreaterThanOrEqual(2);
  });
});

describe('moderation', () => {
  it('queues and resolves prompts, comments and reports', async () => {
    const author = await t.createUser();
    const [p] = await t.db.insert(prompts).values({ authorId: author.userId, title: 'T', body: 'b', type: 'image', status: 'review' }).returning();
    const [c] = await t.db.insert(comments).values({ promptId: p!.id, userId: author.userId, text: 'salom', status: 'pending' }).returning();
    const [r] = await t.db.insert(reports).values({ targetType: 'prompt', targetId: p!.id, reporterId: author.userId, reason: 'spam' }).returning();
    const q = await t.http.get('/admin/moderation').set(admin.auth);
    expect(q.body.counts).toEqual({ prompts: 1, comments: 1, reports: 1 });
    expect((await t.http.post(`/admin/moderation/prompt/${p!.id}/approve`).set(admin.auth).send({})).status).toBe(200);
    expect((await t.db.select().from(prompts))[0]).toMatchObject({ status: 'published' });
    expect((await t.http.post(`/admin/moderation/prompt/${p!.id}/hide`).set(admin.auth).send({})).status).toBe(400); // reason required
    expect((await t.http.post(`/admin/moderation/prompt/${p!.id}/hide`).set(admin.auth).send({ reason: 'shikoyat' })).status).toBe(200);
    expect((await t.http.post(`/admin/moderation/comment/${c!.id}/approve`).set(admin.auth).send({})).status).toBe(200);
    expect((await t.db.select().from(comments))[0]!.status).toBe('visible');
    expect((await t.http.post(`/admin/moderation/report/${r!.id}/approve`).set(admin.auth).send({})).status).toBe(200);
    expect((await t.db.select().from(reports))[0]).toMatchObject({ status: 'resolved', resolvedBy: admin.userId });
    expect((await t.http.post(`/admin/moderation/foo/${r!.id}/approve`).set(admin.auth).send({})).status).toBe(400);
  });
});

describe('catalog', () => {
  it('lists and patches package price/active with audit; rejects unknown fields', async () => {
    const [pkg] = await t.db.insert(creditPackages).values({ slug: 'c1', name: 'C', credits: 10, priceUzs: 1000, priceStars: 5 }).returning();
    expect((await t.http.get('/admin/catalog/packages').set(admin.auth)).body.items).toHaveLength(1);
    const r = await t.http.patch(`/admin/catalog/packages/${pkg!.id}`).set(admin.auth).send({ active: false, priceUzs: 2000 });
    expect(r.status).toBe(200);
    expect((await t.db.select().from(creditPackages))[0]).toMatchObject({ active: false, priceUzs: 2000 });
    expect((await t.http.patch(`/admin/catalog/packages/${pkg!.id}`).set(admin.auth).send({ credits: 1 })).status).toBe(400);
    expect((await t.http.patch(`/admin/catalog/packages/${pkg!.id}`).set(admin.auth).send({})).status).toBe(400);
    expect((await t.http.get('/admin/catalog/nope').set(admin.auth)).status).toBe(400);
    const log = await t.db.select().from(auditLog).where(eq(auditLog.action, 'catalog.packages.patch'));
    expect(log[0]!.data).toMatchObject({ before: { active: true, priceUzs: 1000 }, after: { active: false, priceUzs: 2000 } });
  });
});

describe('audit + AdminActionsService contract', () => {
  it('records agent actions with actor null and pages by cursor', async () => {
    const svc = t.get(AdminActionsService);
    const u = await t.createUser();
    const res = await svc.execute('user.credit_adjust', u.userId, { amount: 20, reason: 'agent bonus', requestId: 'appr-1' }, { agentKey: 'moliya' });
    expect(res).toEqual({ ok: true, result: expect.any(String) });
    const [row] = await t.db.select().from(auditLog).where(eq(auditLog.action, 'user.credit_adjust'));
    expect(row!.actorId).toBeNull();
    expect(row!.data.agent).toBe('moliya');
    expect((await t.db.select().from(ledgerEntries))[0]!.idempotencyKey).toBe('admin:appr-1');
    await svc.execute('user.block', u.userId, {}, { agentKey: 'moliya' });
    await svc.execute('user.unblock', u.userId, {}, { agentKey: 'moliya' });
    const p1 = await t.http.get('/admin/audit?limit=2').set(admin.auth);
    expect(p1.body.items).toHaveLength(2);
    expect(p1.body.nextCursor).toBeTruthy();
    const p2 = await t.http.get(`/admin/audit?limit=2&cursor=${encodeURIComponent(p1.body.nextCursor)}`).set(admin.auth);
    expect(p2.body.items).toHaveLength(1);
    expect(p2.body.nextCursor).toBeNull();
    await expect(svc.execute('payout.approve', '00000000-0000-4000-8000-000000000000', {}, { agentKey: 'x' })).rejects.toMatchObject({ code: 'ACTOR_REQUIRED' });
  });
});
