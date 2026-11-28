import { and, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  authIdentities,
  creatorEarnings,
  creatorProfiles,
  notifications,
  payouts,
  promptProofs,
  promptPurchases,
  promptReviews,
  prompts,
  supportRequests,
  users,
  videoProjects,
} from '../src/db/schema';
import { PayoutsService } from '../src/creator/payouts.service';
import { isNotificationEnabled } from '../src/creator/settings';
import { StorageService } from '../src/storage/storage.service';
import { createTestApp, type TestApp } from './app';

let t: TestApp;
beforeEach(async () => {
  t = await createTestApp();
});
afterEach(async () => t.close());

const DAY = 24 * 3600 * 1000;
const applyBody = { acceptTerms: true, displayName: 'Dilnoza', country: 'UZ', payoutMethod: 'card', payoutNumber: '8600 1234 5678 4417' };

async function creator() {
  const u = await t.createUser({ displayName: 'Dilnoza' });
  const r = await t.http.post('/creator/apply').set(u.auth).send(applyBody);
  expect(r.status).toBe(200);
  return u;
}

async function uploaded(n = 3): Promise<{ url: string }[]> {
  const storage = t.get(StorageService);
  const out: { url: string }[] = [];
  for (let i = 0; i < n; i++) out.push({ url: (await storage.save(Buffer.from(`proof-${i}-${Math.random()}`), 'png')).url });
  return out;
}

async function promptBody(patch: Record<string, unknown> = {}) {
  return {
    title: 'Asal reklamasi uchun rasm',
    description: 'Tabiiy asal mahsuloti uchun issiq rustik fotosurat',
    kind: 'open_paid',
    type: 'image',
    models: ['Midjourney v6'],
    body: 'A cinematic warm rustic still life photograph of a glass jar with golden honey, label reading [BREND_NOMI], morning light',
    proofs: await uploaded(),
    priceCredits: 50,
    ...patch,
  };
}

/** seeds a published prompt of `authorId` with an earning row */
async function sale(authorId: string, amount: number, availableAt: Date, createdAt = new Date()) {
  const buyer = await t.createUser();
  const [p] = await t.db
    .insert(prompts)
    .values({ authorId, title: `Sotilgan prompt ${Math.random()}`, body: `unique body ${Math.random()}`, type: 'image', kind: 'open_paid', priceCredits: amount, status: 'published' })
    .returning();
  const [pp] = await t.db.insert(promptPurchases).values({ userId: buyer.userId, promptId: p!.id, priceCredits: amount }).returning();
  await t.db.insert(creatorEarnings).values({
    creatorId: authorId,
    promptId: p!.id,
    purchaseId: pp!.id,
    gross: amount,
    sharePct: 80,
    amount: Math.floor(amount * 0.8),
    status: 'pending',
    availableAt,
    createdAt,
  });
}

describe('become a creator', () => {
  it('stores only a masked card, sets role creator, returns ref code', async () => {
    const u = await t.createUser();
    const r = await t.http.post('/creator/apply').set(u.auth).send(applyBody);
    expect(r.status).toBe(200);
    expect(r.body.creator).toMatchObject({ status: 'active', payoutMasked: '8600 **** **** 4417', payout: { brand: 'Uzcard', last4: '4417' } });
    expect(JSON.stringify(r.body)).not.toContain('12345678');
    const [cp] = await t.db.select().from(creatorProfiles).where(eq(creatorProfiles.userId, u.userId));
    expect(cp!.payoutDetails).toBe('8600 **** **** 4417');
    const [usr] = await t.db.select().from(users).where(eq(users.id, u.userId));
    expect(usr!.role).toBe('creator');
    expect(cp!.refCode).toBe(usr!.referralCode);
    expect((await t.http.get('/creator/me').set(u.auth)).body.creator.displayName).toBe('Dilnoza');
  });

  it('validates terms, card number and country/method', async () => {
    const u = await t.createUser();
    expect((await t.http.post('/creator/apply').set(u.auth).send({ ...applyBody, acceptTerms: false })).status).toBe(400);
    const bad = await t.http.post('/creator/apply').set(u.auth).send({ ...applyBody, payoutNumber: '1234 5678 90' });
    expect(bad.body.code).toBe('INVALID_PAYOUT_DETAILS');
    const kaspi = await t.http.post('/creator/apply').set(u.auth).send({ ...applyBody, payoutMethod: 'kaspi' });
    expect(kaspi.body.code).toBe('METHOD_NOT_AVAILABLE');
    const kz = await t.http.post('/creator/apply').set(u.auth).send({ ...applyBody, country: 'KZ', payoutMethod: 'kaspi', payoutNumber: '+7 701 123 45 67' });
    expect(kz.body.creator.payoutMasked).toBe('+7 *** *** 45 67');
    expect((await t.http.get('/creator/me').set((await t.createUser()).auth)).body.creator).toBeNull();
  });

  it('does not downgrade an admin', async () => {
    const u = await t.createUser({ role: 'admin' });
    await t.http.post('/creator/apply').set(u.auth).send(applyBody);
    const [usr] = await t.db.select().from(users).where(eq(users.id, u.userId));
    expect(usr!.role).toBe('admin');
  });
});

describe('posting prompts + review pipeline', () => {
  it('non-creators cannot post', async () => {
    const u = await t.createUser();
    const r = await t.http.post('/creator/prompts').set(u.auth).send(await promptBody());
    expect(r.status).toBe(403);
    expect(r.body.code).toBe('NOT_CREATOR');
  });

  it("a new creator's prompt goes to manual review with parsed variables, proofs, review row and a notification", async () => {
    const u = await creator();
    const r = await t.http.post('/creator/prompts').set(u.auth).send(await promptBody());
    expect(r.status).toBe(201);
    expect(r.body).toMatchObject({ status: 'review', reasons: ['first_prompts'] });
    const [p] = await t.db.select().from(prompts).where(eq(prompts.id, r.body.id));
    expect(p).toMatchObject({ authorId: u.userId, status: 'review', priceCredits: 50, variables: [{ name: 'BREND_NOMI' }] });
    expect(p!.coverUrl).toMatch(/^\/files\//);
    expect(await t.db.select().from(promptProofs).where(eq(promptProofs.promptId, r.body.id))).toHaveLength(3);
    const [rev] = await t.db.select().from(promptReviews).where(eq(promptReviews.promptId, r.body.id));
    expect(rev).toMatchObject({ decision: 'review', reasons: ['first_prompts'] });
    const notes = await t.db.select().from(notifications).where(eq(notifications.userId, u.userId));
    expect(notes.map((n) => n.type)).toContain('prompt_review');
  });

  it('validation: title, price, proofs, unknown uploads', async () => {
    const u = await creator();
    const post = async (patch: Record<string, unknown>) => t.http.post('/creator/prompts').set(u.auth).send(await promptBody(patch));
    expect((await post({ title: 'qisqa' })).status).toBe(400);
    expect((await post({ priceCredits: 10 })).status).toBe(400);
    expect((await post({ kind: 'closed_recipe', authorFeeCredits: 101 })).status).toBe(400);
    expect((await post({ proofs: (await uploaded(2)) })).status).toBe(400);
    const missing = await post({ proofs: [...(await uploaded(2)), { url: '/files/2026/01/nope.png' }] });
    expect(missing.body.code).toBe('PROOF_NOT_FOUND');
    const same = (await uploaded(1))[0]!;
    expect((await post({ proofs: [same, same, ...(await uploaded(1))] })).body.code).toBe('PROOF_DUPLICATE');
  });

  it('internal models need a Promtis-made proof from your own finished video', async () => {
    const u = await creator();
    const other = await t.createUser();
    const [mine] = await t.db
      .insert(videoProjects)
      .values({ userId: u.userId, status: 'done', outputUrl: '/files/x/out.mp4', coverUrl: '/files/x/cover.png' })
      .returning();
    const [theirs] = await t.db.insert(videoProjects).values({ userId: other.userId, status: 'done', outputUrl: '/files/y/out.mp4' }).returning();
    const base = { kind: 'closed_recipe', type: 'video', models: ['Kling 1.5'], authorFeeCredits: 10 };
    const noPromtis = await t.http.post('/creator/prompts').set(u.auth).send(await promptBody(base));
    expect(noPromtis.status).toBe(400);
    expect(JSON.stringify(noPromtis.body.details)).toContain('PROMTIS_PROOF_REQUIRED');
    const stolen = await t.http.post('/creator/prompts').set(u.auth).send(await promptBody({ ...base, proofs: [{ projectId: theirs!.id }, ...(await uploaded(2))] }));
    expect(stolen.body.code).toBe('PROOF_PROJECT_INVALID');
    const ok = await t.http.post('/creator/prompts').set(u.auth).send(await promptBody({ ...base, proofs: [{ projectId: mine!.id }, ...(await uploaded(2))] }));
    expect(ok.status).toBe(201);
    const proofs = await t.db.select().from(promptProofs).where(eq(promptProofs.promptId, ok.body.id));
    expect(proofs.find((p) => p.source === 'promtis')).toMatchObject({ mediaUrl: '/files/x/out.mp4', mediaType: 'video' });
    const [p] = await t.db.select().from(prompts).where(eq(prompts.id, ok.body.id));
    expect(p).toMatchObject({ coverUrl: '/files/x/cover.png', priceCredits: 0, authorFeeCredits: 10 });
  });

  it('links in the text → needs_fix with reason', async () => {
    const u = await creator();
    const r = await t.http.post('/creator/prompts').set(u.auth).send(await promptBody({ description: 'Batafsil: https://t.me/mychannel' }));
    expect(r.body.status).toBe('needs_fix');
    expect(r.body.reasons).toContain('link');
    const list = await t.http.get('/creator/prompts').set(u.auth);
    expect(list.body.items[0]).toMatchObject({ status: 'needs_fix', reasons: ['link'] });
  });

  it('trusted creator with a clean prompt → auto-published; a near-duplicate → manual review', async () => {
    const u = await creator();
    for (let i = 0; i < 5; i++) {
      await t.db.insert(prompts).values({ authorId: u.userId, title: `Eski prompt ${i}`, body: `old body number ${i} with words`, type: 'image', status: 'published', ratingAvg: 4.8, ratingCount: 10 });
    }
    const [first] = await t.db.select().from(prompts).where(eq(prompts.authorId, u.userId)).limit(1);
    for (let i = 0; i < 20; i++) {
      const b = await t.createUser();
      await t.db.insert(promptPurchases).values({ userId: b.userId, promptId: first!.id, priceCredits: 20 });
    }
    const pub = await t.http.post('/creator/prompts').set(u.auth).send(await promptBody());
    expect(pub.body).toMatchObject({ status: 'published', reasons: [] });
    const [p] = await t.db.select().from(prompts).where(eq(prompts.id, pub.body.id));
    expect(p!.publishedAt).not.toBeNull();
    expect((await t.http.get('/creator/me').set(u.auth)).body.creator.trusted).toBe(true);

    const dup = await t.http.post('/creator/prompts').set(u.auth).send(await promptBody({ title: 'Asal reklamasi nusxasi' }));
    expect(dup.body).toMatchObject({ status: 'review', reasons: ['duplicate'] });
    const [rev] = await t.db.select().from(promptReviews).where(eq(promptReviews.promptId, dup.body.id));
    expect(rev!.duplicateOfId).toBe(pub.body.id);
    expect(rev!.similarity).toBe(1);
  });

  it('edit → re-review; only the author; kind locked after a sale', async () => {
    const u = await creator();
    const r = await t.http.post('/creator/prompts').set(u.auth).send(await promptBody({ description: 'https://spam.example' }));
    expect(r.body.status).toBe('needs_fix');
    const fixed = await t.http.patch(`/creator/prompts/${r.body.id}`).set(u.auth).send(await promptBody({ title: 'Asal reklamasi tuzatilgan' }));
    expect(fixed.body.status).toBe('review');
    expect(await t.db.select().from(promptReviews).where(eq(promptReviews.promptId, r.body.id))).toHaveLength(2);
    const got = await t.http.get(`/creator/prompts/${r.body.id}`).set(u.auth);
    expect(got.body).toMatchObject({ title: 'Asal reklamasi tuzatilgan', proofs: expect.any(Array) });

    const stranger = await creator();
    expect((await t.http.patch(`/creator/prompts/${r.body.id}`).set(stranger.auth).send(await promptBody())).status).toBe(404);
    expect((await t.http.get(`/creator/prompts/${r.body.id}`).set(stranger.auth)).status).toBe(404);

    const b = await t.createUser();
    await t.db.insert(promptPurchases).values({ userId: b.userId, promptId: r.body.id, priceCredits: 50 });
    const relock = await t.http
      .patch(`/creator/prompts/${r.body.id}`)
      .set(u.auth)
      .send(await promptBody({ kind: 'free', priceCredits: 0 }));
    expect(relock.body.code).toBe('KIND_LOCKED');
  });

  it('my prompts list has views/copies/purchases/conversion', async () => {
    const u = await creator();
    const r = await t.http.post('/creator/prompts').set(u.auth).send(await promptBody());
    await t.db.update(prompts).set({ viewsCount: 100, copiesCount: 6 }).where(eq(prompts.id, r.body.id));
    for (let i = 0; i < 4; i++) {
      const b = await t.createUser();
      await t.db.insert(promptPurchases).values({ userId: b.userId, promptId: r.body.id, priceCredits: 50 });
    }
    const list = await t.http.get('/creator/prompts').set(u.auth);
    expect(list.body.items[0]).toMatchObject({ views: 100, copies: 6, purchases: 4, conversion: 0.1 });
  });
});

describe('earnings and payouts', () => {
  it('summary splits pending / available by available_at and buckets daily sales', async () => {
    const u = await creator();
    await sale(u.userId, 1000, new Date(Date.now() - DAY)); // 800 available
    await sale(u.userId, 500, new Date(Date.now() + 13 * DAY)); // 400 pending
    const r = await t.http.get('/creator/earnings?period=7d').set(u.auth);
    expect(r.body).toMatchObject({ pending: 400, available: 800, withdrawn: 0, inReview: 0, sales: 2, earned: 1200, period: '7d' });
    expect(r.body.daily).toHaveLength(7);
    expect(r.body.daily.at(-1).sales).toBe(2);
    expect(r.body.nextAvailableAt).not.toBeNull();
  });

  it('withdraw: min, ≤ available, split rows, one open request, reject returns funds, approve/paid idempotent', async () => {
    const u = await creator();
    await sale(u.userId, 1000, new Date(Date.now() - DAY)); // 800
    await sale(u.userId, 1000, new Date(Date.now() - DAY)); // 800
    await sale(u.userId, 1000, new Date(Date.now() + DAY)); // 800 pending
    expect((await t.http.post('/creator/payouts').set(u.auth).send({ amount: 999 })).body.code).toBe('PAYOUT_MIN');
    const tooMuch = await t.http.post('/creator/payouts').set(u.auth).send({ amount: 1700 });
    expect(tooMuch.body).toMatchObject({ code: 'INSUFFICIENT_EARNINGS', details: { available: 1600 } });

    const ok = await t.http.post('/creator/payouts').set(u.auth).send({ amount: 1200 });
    expect(ok.status).toBe(201);
    expect(ok.body).toMatchObject({ amount: 1200, status: 'requested', details: '8600 **** **** 4417', payout: { brand: 'Uzcard' } });
    let s = (await t.http.get('/creator/earnings').set(u.auth)).body;
    expect(s).toMatchObject({ available: 400, withdrawn: 1200, pending: 800, inReview: 1200, sales: 3 });
    const withdrawn = await t.db.select().from(creatorEarnings).where(eq(creatorEarnings.payoutId, ok.body.id));
    expect(withdrawn.reduce((a, r) => a + r.amount, 0)).toBe(1200);

    expect((await t.http.post('/creator/payouts').set(u.auth).send({ amount: 1000 })).body.code).toBe('PAYOUT_OPEN');

    const svc = t.get(PayoutsService);
    const admin = await t.createUser({ role: 'admin' });
    const rej = await svc.reject(ok.body.id, admin.userId, 'Karta egasi mos emas');
    expect(rej.status).toBe('rejected');
    await svc.reject(ok.body.id, admin.userId, 'again'); // idempotent no-op
    s = (await t.http.get('/creator/earnings').set(u.auth)).body;
    expect(s).toMatchObject({ available: 1600, withdrawn: 0, inReview: 0 });
    await expect(svc.approve(ok.body.id, admin.userId)).rejects.toMatchObject({ code: 'PAYOUT_STATE' });

    const second = await t.http.post('/creator/payouts').set(u.auth).send({ amount: 1600 });
    expect(second.status).toBe(201);
    await svc.approve(second.body.id, admin.userId);
    expect((await svc.approve(second.body.id, admin.userId)).status).toBe('approved');
    expect((await svc.markPaid(second.body.id, admin.userId)).status).toBe('paid');
    s = (await t.http.get('/creator/earnings').set(u.auth)).body;
    expect(s).toMatchObject({ available: 0, withdrawn: 1600 });
    const list = await t.http.get('/creator/payouts').set(u.auth);
    expect(list.body).toMatchObject({ hasOpen: false, available: 0, min: 1000, payout: { brand: 'Uzcard', last4: '4417' } });
    expect(list.body.items.map((p: { status: string }) => p.status)).toEqual(['paid', 'rejected']);
    const notes = await t.db.select().from(notifications).where(eq(notifications.userId, u.userId));
    expect(notes.map((n) => n.type)).toEqual(expect.arrayContaining(['payout_rejected', 'payout_approved', 'payout_paid']));
  });

  it('concurrent withdraw requests: exactly one succeeds, nothing is double-spent', async () => {
    const u = await creator();
    await sale(u.userId, 2000, new Date(Date.now() - DAY)); // 1600
    const rs = await Promise.all(Array.from({ length: 4 }, () => t.http.post('/creator/payouts').set(u.auth).send({ amount: 1000 })));
    expect(rs.filter((r) => r.status === 201)).toHaveLength(1);
    const ps = await t.db.select().from(payouts).where(eq(payouts.creatorId, u.userId));
    expect(ps).toHaveLength(1);
    const e = await t.db.select().from(creatorEarnings).where(eq(creatorEarnings.creatorId, u.userId));
    expect(e.reduce((a, r) => a + r.amount, 0)).toBe(1600);
    expect(e.filter((r) => r.status === 'withdrawn').reduce((a, r) => a + r.amount, 0)).toBe(1000);
  });

  it('non-creators cannot withdraw', async () => {
    const u = await t.createUser();
    expect((await t.http.post('/creator/payouts').set(u.auth).send({ amount: 1000 })).body.code).toBe('NOT_CREATOR');
  });
});

describe('profile, settings, support', () => {
  it('profile summary has stats, balance and creator block', async () => {
    const u = await creator();
    await t.db.insert(videoProjects).values([
      { userId: u.userId, status: 'done' },
      { userId: u.userId, status: 'failed' },
      { userId: u.userId, status: 'draft' },
    ]);
    await sale(u.userId, 100, new Date());
    const r = await t.http.get('/profile').set(u.auth);
    expect(r.status).toBe(200);
    expect(r.body.user.id).toBe(u.userId);
    expect(r.body.balance).toMatchObject({ available: expect.any(Number) });
    expect(r.body.stats).toMatchObject({ videos: 2, videosDone: 1, promptsTotal: 0 });
    expect(r.body.creator).toMatchObject({ status: 'active', salesThisMonth: 1, earnedThisMonth: 80, prompts: 1 });
    const plain = await t.createUser();
    expect((await t.http.get('/profile').set(plain.auth)).body.creator).toBeNull();
    expect((await t.http.get('/profile')).status).toBe(401);
  });

  it('settings: defaults, partial patch per channel, locale, accounts', async () => {
    const u = await t.createUser();
    await t.db.insert(authIdentities).values({ userId: u.userId, provider: 'telegram', providerUserId: '42' });
    let s = (await t.http.get('/settings').set(u.auth)).body;
    expect(s.notifications.plan).toEqual({ inApp: false, telegram: false });
    expect(s.notifications.video).toEqual({ inApp: true, telegram: true });
    expect(s.accounts[0]).toEqual({ provider: 'telegram', connected: true, available: true });
    s = (await t.http.patch('/settings').set(u.auth).send({ locale: 'ru', notifications: { video: { telegram: false }, plan: { inApp: true } } })).body;
    expect(s.locale).toBe('ru');
    expect(s.notifications.video).toEqual({ inApp: true, telegram: false });
    expect(s.notifications.plan).toEqual({ inApp: true, telegram: false });
    expect(await isNotificationEnabled(t.db, u.userId, 'video_done', 'telegram')).toBe(false);
    expect(await isNotificationEnabled(t.db, u.userId, 'video_done', 'inApp')).toBe(true);
    expect(await isNotificationEnabled(t.db, u.userId, 'system', 'telegram')).toBe(true);
    expect((await t.http.patch('/settings').set(u.auth).send({ notifications: { bogus: { inApp: true } } })).status).toBe(400);
  });

  it('delete account anonymizes, detaches identities, hides prompts; blocked while a payout is open', async () => {
    const u = await creator();
    await t.db.insert(authIdentities).values({ userId: u.userId, provider: 'telegram', providerUserId: '777' });
    await t.db.insert(prompts).values({ authorId: u.userId, title: 'Mening promptim', body: 'body body', type: 'text', status: 'published' });
    await sale(u.userId, 2000, new Date(Date.now() - DAY));
    await t.http.post('/creator/payouts').set(u.auth).send({ amount: 1000 });
    expect((await t.http.post('/settings/delete-account').set(u.auth).send({ confirm: true })).body.code).toBe('PAYOUT_OPEN');
    await t.db.update(payouts).set({ status: 'paid' }).where(eq(payouts.creatorId, u.userId));

    expect((await t.http.post('/settings/delete-account').set(u.auth).send({})).status).toBe(400);
    const r = await t.http.post('/settings/delete-account').set(u.auth).send({ confirm: true });
    expect(r.body).toEqual({ deleted: true });
    const [usr] = await t.db.select().from(users).where(eq(users.id, u.userId));
    expect(usr).toMatchObject({ displayName: null, avatarUrl: null, role: 'user' });
    const ids = await t.db.select().from(authIdentities).where(eq(authIdentities.userId, u.userId));
    expect(ids[0]!.provider).toBe('deleted:telegram');
    expect(await t.db.select().from(authIdentities).where(and(eq(authIdentities.provider, 'telegram'), eq(authIdentities.providerUserId, '777')))).toHaveLength(0);
    const [cp] = await t.db.select().from(creatorProfiles).where(eq(creatorProfiles.userId, u.userId));
    expect(cp).toMatchObject({ status: 'blocked', payoutDetails: null });
    const ps = await t.db.select().from(prompts).where(eq(prompts.authorId, u.userId));
    expect(ps.every((p) => p.status !== 'published')).toBe(true);
    expect(await isNotificationEnabled(t.db, u.userId, 'system', 'inApp')).toBe(false);
  });

  it('support request is stored and admins are notified; daily limit', async () => {
    const admin = await t.createUser({ role: 'admin' });
    const u = await t.createUser();
    const r = await t.http.post('/support').set(u.auth).send({ topic: 'payments', message: "To'lov o'tmadi, yordam bering" });
    expect(r.status).toBe(201);
    const [row] = await t.db.select().from(supportRequests).where(eq(supportRequests.id, r.body.id));
    expect(row).toMatchObject({ userId: u.userId, topic: 'payments', status: 'open' });
    const notes = await t.db.select().from(notifications).where(eq(notifications.userId, admin.userId));
    expect(notes[0]).toMatchObject({ type: 'support' });
    expect((await t.http.post('/support').set(u.auth).send({ message: 'hi' })).status).toBe(400);
    for (let i = 0; i < 4; i++) await t.http.post('/support').set(u.auth).send({ message: `Savol raqam ${i}` });
    expect((await t.http.post('/support').set(u.auth).send({ message: 'Yana bitta savol' })).status).toBe(429);
  });

  it('GET /creator/config is public', async () => {
    const r = await t.http.get('/creator/config');
    expect(r.status).toBe(200);
    expect(r.body.limits).toMatchObject({ PAYOUT_MIN: 1000, PRICE_MIN: 20, PRICE_MAX: 5000 });
    expect(r.body.models.find((m: { id: string }) => m.id === 'Kling 1.5').internal).toBe(true);
  });
});
