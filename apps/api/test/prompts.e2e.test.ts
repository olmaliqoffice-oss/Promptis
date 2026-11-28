import { randomBytes } from 'node:crypto';
import { and, eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { comments, creatorEarnings, ledgerEntries, notifications, promptProofs, promptPurchases, prompts } from '../src/db/schema';
import { StorageService } from '../src/storage/storage.service';
import { WalletService } from '../src/wallet/wallet.service';
import { createTestApp, type TestApp } from './app';

const PAID_BODY =
  'A hyper-realistic 3D product commercial rotation shot of a premium glass [mahsulot] with tactile wooden lid and rustic twine tag, ' +
  'cinematic warm studio lighting, 360 smooth orbit camera, 8k resolution, photorealistic particles of golden honey floating in gentle sunbeam';

const DAY = 86_400_000;
const old = () => new Date(Date.now() - 30 * DAY);

let t: TestApp;
let author: Awaited<ReturnType<TestApp['createUser']>>;

async function mkPrompt(values: Partial<typeof prompts.$inferInsert> = {}) {
  const [p] = await t.db
    .insert(prompts)
    .values({
      authorId: author.userId,
      title: 'Asal reklamasi',
      description: 'Mahsulot uchun 3D video',
      body: 'Free body about [mahsulot] with five words or more here',
      type: 'video',
      status: 'published',
      publishedAt: new Date(),
      niche: 'food',
      models: ['Kling 1.5'],
      ...values,
    })
    .returning();
  return p!;
}

beforeEach(async () => {
  t = await createTestApp();
  author = await t.createUser({ displayName: 'Dilnoza', role: 'creator', createdAt: old() });
});
afterEach(async () => t.close());

describe('GET /prompts', () => {
  test('tabs, total, cursor paging, paid body never in preview', async () => {
    for (let i = 0; i < 3; i++) await mkPrompt({ title: `Bepul ${i}`, copiesCount: i });
    await mkPrompt({ title: 'Pullik', kind: 'open_paid', priceCredits: 40, body: PAID_BODY });
    await mkPrompt({ title: 'Yopiq', kind: 'closed_recipe', authorFeeCredits: 5, type: 'text' });
    await mkPrompt({ title: 'Draft', status: 'review' });

    const free = await t.http.get('/prompts?tab=free&limit=2');
    expect(free.status).toBe(200);
    expect(free.body.total).toBe(3);
    expect(free.body.items).toHaveLength(2);
    expect(free.body.items[0].title).toBe('Bepul 2'); // popular first
    expect(free.body.items[0].bodyPreview).toContain('Free body');
    const page2 = await t.http.get(`/prompts?tab=free&limit=2&cursor=${free.body.nextCursor}`);
    expect(page2.body.items.map((x: { title: string }) => x.title)).toEqual(['Bepul 0']);
    expect(page2.body.nextCursor).toBeNull();

    const market = await t.http.get('/prompts?tab=market');
    expect(market.body.total).toBe(2);
    const paid = market.body.items.find((x: { title: string }) => x.title === 'Pullik');
    expect(paid).toMatchObject({ kind: 'open_paid', priceCredits: 40, bodyPreview: null });
    expect(market.body.items.find((x: { title: string }) => x.title === 'Yopiq')).toMatchObject({ priceCredits: 5, bodyPreview: null });
    expect(JSON.stringify(market.body)).not.toContain('hyper-realistic');
  });

  test('filters: q, type, model prefix, price band, rating, proven, sort cheap', async () => {
    const a = await mkPrompt({ title: 'Tort reklamasi', tags: ['qandolat'], type: 'video', models: ['Kling 1.5'], ratingAvg: 4.8 });
    await mkPrompt({ title: 'Bio yozish', type: 'text', models: ['ChatGPT'], ratingAvg: 4.1 });
    const c = await mkPrompt({ title: 'Zargarlik', kind: 'open_paid', priceCredits: 12, type: 'image', models: ['Midjourney v6'] });
    await mkPrompt({ title: 'Qimmat', kind: 'open_paid', priceCredits: 150, type: 'image', models: ['Flux'] });
    await t.db.insert(promptProofs).values({ promptId: a.id, mediaUrl: '/files/x.png', source: 'promtis' });

    const ids = async (qs: string) => (await t.http.get(`/prompts?${qs}`)).body.items.map((x: { title: string }) => x.title).sort();
    expect(await ids('q=qandolat')).toEqual(['Tort reklamasi']);
    expect(await ids('q=TORT')).toEqual(['Tort reklamasi']);
    expect(await ids('type=text,image')).toEqual(['Bio yozish', 'Qimmat', 'Zargarlik']);
    expect(await ids('model=kling')).toEqual(['Tort reklamasi']);
    expect(await ids('model=midjourney')).toEqual(['Zargarlik']);
    expect(await ids('price=1-20')).toEqual(['Zargarlik']);
    expect(await ids(`price=${encodeURIComponent('100+')}`)).toEqual(['Qimmat']);
    expect(await ids('rating=4.5')).toEqual(['Tort reklamasi']);
    expect(await ids('proven=1')).toEqual(['Tort reklamasi']);
    const cheap = await t.http.get('/prompts?tab=market&sort=cheap');
    expect(cheap.body.items[0].id).toBe(c.id);
    expect((await t.http.get('/prompts?sort=bogus')).status).toBe(400);
  });

  test('saved flag for signed-in users; facets', async () => {
    const p = await mkPrompt();
    const u = await t.createUser();
    await t.http.post(`/prompts/${p.id}/save`).set(u.auth).expect(200);
    const r = await t.http.get('/prompts').set(u.auth);
    expect(r.body.items[0].saved).toBe(true);
    expect((await t.http.get('/prompts')).body.items[0].saved).toBeUndefined();
    expect((await t.http.get('/prompts/saved').set(u.auth)).body.items).toHaveLength(1);
    await t.http.delete(`/prompts/${p.id}/save`).set(u.auth).expect(200);
    expect((await t.http.get('/prompts/saved').set(u.auth)).body.items).toHaveLength(0);
    expect((await t.http.get('/prompts/facets')).body).toMatchObject({ models: ['Kling'], niches: ['food'], types: ['video'] });
  });
});

describe('GET /prompts/:id', () => {
  test('free: body visible to guests; by slug too; proofs and author', async () => {
    const p = await mkPrompt({ slug: 'asal' });
    await t.db.insert(promptProofs).values([
      { promptId: p.id, mediaUrl: '/files/a.png', source: 'promtis', sort: 0 },
      { promptId: p.id, mediaUrl: '/files/b.png', source: 'uploaded', sort: 1 },
    ]);
    const r = await t.http.get('/prompts/asal');
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ id: p.id, body: p.body, bodyLocked: false, isProven: true, me: null });
    expect(r.body.proofs.map((x: { source: string }) => x.source)).toEqual(['promtis', 'uploaded']);
    expect(r.body.author).toMatchObject({ id: author.userId, displayName: 'Dilnoza', promptsCount: 1 });
  });

  test('open paid: locked for guests and non-buyers, open for the author', async () => {
    const p = await mkPrompt({ kind: 'open_paid', priceCredits: 40, body: PAID_BODY });
    const guest = await t.http.get(`/prompts/${p.id}`);
    expect(guest.body).toMatchObject({ body: null, bodyLocked: true, priceCredits: 40 });
    expect(JSON.stringify(guest.body)).not.toContain('hyper-realistic');
    const u = await t.createUser();
    expect((await t.http.get(`/prompts/${p.id}`).set(u.auth)).body).toMatchObject({ body: null, me: { purchased: false, canRate: false } });
    expect((await t.http.get(`/prompts/${p.id}`).set(author.auth)).body).toMatchObject({ body: PAID_BODY, me: { isAuthor: true } });
  });

  test('closed recipe never shows the body to others; copy is refused', async () => {
    const p = await mkPrompt({ kind: 'closed_recipe', authorFeeCredits: 5, body: PAID_BODY });
    const u = await t.createUser();
    expect((await t.http.get(`/prompts/${p.id}`).set(u.auth)).body).toMatchObject({ body: null, authorFeeCredits: 5 });
    const c = await t.http.post(`/prompts/${p.id}/copy`).set(u.auth);
    expect(c.status).toBe(403);
    expect(c.body.code).toBe('PROMPT_CLOSED');
  });

  test('non-published prompts are 404 except for the author', async () => {
    const p = await mkPrompt({ status: 'review' });
    expect((await t.http.get(`/prompts/${p.id}`)).status).toBe(404);
    expect((await t.http.get(`/prompts/${p.id}`).set(author.auth)).status).toBe(200);
    expect((await t.http.get('/prompts/no-such-slug')).status).toBe(404);
  });
});

describe('POST /prompts/:id/copy', () => {
  test('free: returns body, records copy, counts each user once', async () => {
    const p = await mkPrompt();
    const u = await t.createUser();
    const a = await t.http.post(`/prompts/${p.id}/copy`).set(u.auth);
    expect(a.status).toBe(200);
    expect(a.body).toEqual({ body: p.body, copiesCount: 1 });
    expect((await t.http.post(`/prompts/${p.id}/copy`).set(u.auth)).body.copiesCount).toBe(1);
    expect((await t.http.get(`/prompts/${p.id}`).set(u.auth)).body.me).toMatchObject({ copied: true, canRate: true, canAddResult: true });
    expect((await t.http.post(`/prompts/${p.id}/copy`)).status).toBe(401);
  });

  test('open paid without purchase -> 402 PROMPT_LOCKED', async () => {
    const p = await mkPrompt({ kind: 'open_paid', priceCredits: 10, body: PAID_BODY });
    const u = await t.createUser();
    const r = await t.http.post(`/prompts/${p.id}/copy`).set(u.auth);
    expect(r.status).toBe(402);
    expect(r.body.code).toBe('PROMPT_LOCKED');
  });
});

describe('POST /prompts/:id/purchase', () => {
  test('cash only: bonus credits cannot buy (402), cash can; earning 80% pending for 14 days; creator notified', async () => {
    const p = await mkPrompt({ kind: 'open_paid', priceCredits: 40, body: PAID_BODY, title: 'Asal' });
    const u = await t.createUser();
    const wallet = t.get(WalletService);
    await wallet.grant(u.userId, 100, 'bonus', 'welcome', `welcome:${u.userId}`);

    const poor = await t.http.post(`/prompts/${p.id}/purchase`).set(u.auth).send({});
    expect(poor.status).toBe(402);
    expect(poor.body.code).toBe('INSUFFICIENT_FUNDS');

    await wallet.grant(u.userId, 50, 'cash', 'topup', `test:${u.userId}`);
    const r = await t.http.post(`/prompts/${p.id}/purchase`).set(u.auth).send({});
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ alreadyOwned: false, body: PAID_BODY, purchase: { priceCredits: 40, viaRef: false }, balance: { cash: 10, bonus: 100, reserved: 0 } });

    const [earning] = await t.db.select().from(creatorEarnings);
    expect(earning).toMatchObject({ creatorId: author.userId, promptId: p.id, purchaseId: r.body.purchase.id, gross: 40, sharePct: 80, amount: 32, status: 'pending' });
    const days = (earning!.availableAt.getTime() - Date.now()) / DAY;
    expect(days).toBeGreaterThan(13.9);
    expect(days).toBeLessThan(14.1);
    const [n] = await t.db.select().from(notifications).where(eq(notifications.userId, author.userId));
    expect(n).toMatchObject({ type: 'prompt_sold' });
    const [purchase] = await t.db.select().from(promptPurchases);
    expect(purchase!.holdId).toBeTruthy();
    const spend = await t.db.select().from(ledgerEntries).where(and(eq(ledgerEntries.userId, u.userId), eq(ledgerEntries.reason, 'spend:marketplace')));
    expect(spend.map((e) => [e.pot, e.amount, e.refId])).toEqual([['cash', -40, `prompt:${p.id}`]]);

    // now unlocked
    expect((await t.http.get(`/prompts/${p.id}`).set(u.auth)).body).toMatchObject({ body: PAID_BODY, me: { purchased: true, canRate: true } });
    expect((await t.http.post(`/prompts/${p.id}/copy`).set(u.auth)).status).toBe(200);
    expect((await t.db.select().from(prompts).where(eq(prompts.id, p.id)))[0]!.salesCount).toBe(1);
  });

  test('idempotent: buying again returns the same purchase without charging', async () => {
    const p = await mkPrompt({ kind: 'open_paid', priceCredits: 10, body: PAID_BODY });
    const u = await t.createUser();
    await t.get(WalletService).grant(u.userId, 25, 'cash', 'topup', `t:${u.userId}`);
    const a = await t.http.post(`/prompts/${p.id}/purchase`).set(u.auth).send({});
    const b = await t.http.post(`/prompts/${p.id}/purchase`).set(u.auth).send({});
    expect(b.status).toBe(200);
    expect(b.body.alreadyOwned).toBe(true);
    expect(b.body.purchase.id).toBe(a.body.purchase.id);
    expect(b.body.balance.cash).toBe(15);
    expect(await t.db.select().from(creatorEarnings)).toHaveLength(1);
  });

  test('two parallel purchases -> exactly one charge, one purchase, one earning', async () => {
    const p = await mkPrompt({ kind: 'open_paid', priceCredits: 10, body: PAID_BODY });
    const u = await t.createUser();
    await t.get(WalletService).grant(u.userId, 100, 'cash', 'topup', `t:${u.userId}`);
    const rs = await Promise.all([1, 2, 3].map(() => t.http.post(`/prompts/${p.id}/purchase`).set(u.auth).send({})));
    expect(rs.map((r) => r.status)).toEqual([200, 200, 200]);
    expect(rs.filter((r) => !r.body.alreadyOwned)).toHaveLength(1);
    expect(await t.db.select().from(promptPurchases)).toHaveLength(1);
    expect(await t.db.select().from(creatorEarnings)).toHaveLength(1);
    expect((await t.get(WalletService).getBalance(u.userId)).cash).toBe(90);
  });

  test("bought through the creator's own ref link -> 95% share; foreign ref -> 80%", async () => {
    const p = await mkPrompt({ kind: 'open_paid', priceCredits: 100, body: PAID_BODY });
    const [authorRow] = await t.db.execute<{ referral_code: string }>(`select referral_code from users where id = '${author.userId}'`).then((r) => ((r as unknown as { rows?: unknown[] }).rows ?? r) as { referral_code: string }[]);
    const u1 = await t.createUser();
    const u2 = await t.createUser();
    for (const u of [u1, u2]) await t.get(WalletService).grant(u.userId, 100, 'cash', 'topup', `t:${u.userId}`);
    const other = await t.createUser();
    const [otherRow] = await t.db.execute<{ referral_code: string }>(`select referral_code from users where id = '${other.userId}'`).then((r) => ((r as unknown as { rows?: unknown[] }).rows ?? r) as { referral_code: string }[]);

    const a = await t.http.post(`/prompts/${p.id}/purchase`).set(u1.auth).send({ ref: authorRow!.referral_code.toLowerCase() });
    expect(a.body.purchase.viaRef).toBe(true);
    const b = await t.http.post(`/prompts/${p.id}/purchase`).set(u2.auth).send({ ref: otherRow!.referral_code });
    expect(b.body.purchase.viaRef).toBe(false);
    const rows = await t.db.select().from(creatorEarnings);
    expect(rows.map((r) => [r.sharePct, r.amount]).sort()).toEqual([[80, 80], [95, 95]]);
  });

  test('free, closed recipe and own prompt are not purchasable', async () => {
    const u = await t.createUser();
    const free = await mkPrompt();
    const closed = await mkPrompt({ kind: 'closed_recipe', authorFeeCredits: 5 });
    const paid = await mkPrompt({ kind: 'open_paid', priceCredits: 5 });
    expect((await t.http.post(`/prompts/${free.id}/purchase`).set(u.auth).send({})).body.code).toBe('PROMPT_FREE');
    expect((await t.http.post(`/prompts/${closed.id}/purchase`).set(u.auth).send({})).body.code).toBe('PROMPT_NOT_FOR_SALE');
    expect((await t.http.post(`/prompts/${paid.id}/purchase`).set(author.auth).send({})).body.code).toBe('OWN_PROMPT');
  });
});

describe('comments pipeline', () => {
  test('new accounts wait 24h (unless Telegram-verified); clean text is visible', async () => {
    const p = await mkPrompt();
    const fresh = await t.createUser();
    const r = await t.http.post(`/prompts/${p.id}/comments`).set(fresh.auth).send({ text: 'Zo‘r prompt!' });
    expect(r.status).toBe(403);
    expect(r.body.code).toBe('ACCOUNT_TOO_NEW');

    const u = await t.createUser({ createdAt: old(), displayName: 'Aziz' });
    const ok = await t.http.post(`/prompts/${p.id}/comments`).set(u.auth).send({ text: 'Juda foydali prompt, rahmat!' });
    expect(ok.status).toBe(201);
    expect(ok.body.comment).toMatchObject({ kind: 'comment', status: 'visible', isMine: true, isAuthor: false, user: { displayName: 'Aziz' } });
  });

  test('insults are rejected with a reason, links go to review (pending)', async () => {
    const p = await mkPrompt();
    const u = await t.createUser({ createdAt: old() });
    const links = await t.http.post(`/prompts/${p.id}/comments`).set(u.auth).send({ text: 'Mening kanalimga kiring t.me/kanal' });
    expect(links.body.comment).toMatchObject({ status: 'pending' });
    const insult = await t.http.post(`/prompts/${p.id}/comments`).set(u.auth).send({ text: 'ahmoq' });
    expect(insult.body.comment.status).toBe('rejected');
    expect(insult.body.comment.statusReason).toBe('INSULT');

    // guests see only visible; the author of a pending comment sees it too
    expect((await t.http.get(`/prompts/${p.id}/comments`)).body.items).toHaveLength(0);
    const mine = await t.http.get(`/prompts/${p.id}/comments`).set(u.auth);
    expect(mine.body.items.map((c: { status: string }) => c.status)).toEqual(['pending']);
  });

  test('leak check: pasting a paid prompt body is rejected and its author is notified', async () => {
    const paid = await mkPrompt({ kind: 'open_paid', priceCredits: 40, body: PAID_BODY, title: 'Asal' });
    const free = await mkPrompt({ title: 'Boshqa' });
    const u = await t.createUser({ createdAt: old() });
    const r = await t.http.post(`/prompts/${free.id}/comments`).set(u.auth).send({ kind: 'variant', text: `Mana to'liq matn: ${PAID_BODY}` });
    expect(r.status).toBe(201);
    expect(r.body.comment).toMatchObject({ status: 'rejected', statusReason: 'LEAK' });
    const n = await t.db.select().from(notifications).where(eq(notifications.userId, author.userId));
    expect(n.some((x) => x.link === `/prompts/${paid.id}`)).toBe(true);
    // a long chunk (not the whole body) is caught too
    const chunk = PAID_BODY.split(' ').slice(0, 22).join(' ');
    const r2 = await t.http.post(`/prompts/${free.id}/comments`).set(u.auth).send({ text: chunk });
    expect(r2.body.comment.statusReason).toBe('LEAK');
  });

  test('variants only on free prompts', async () => {
    const paid = await mkPrompt({ kind: 'open_paid', priceCredits: 5 });
    const u = await t.createUser({ createdAt: old() });
    const r = await t.http.post(`/prompts/${paid.id}/comments`).set(u.auth).send({ kind: 'variant', text: 'Mening variantim shunday bo‘ladi' });
    expect(r.status).toBe(400);
    expect(r.body.code).toBe('VARIANT_NOT_ALLOWED');
  });

  test('results: need copy first; image score >= 70 visible, < 40 rejected; Promtis video auto-approved', async () => {
    const p = await mkPrompt();
    const u = await t.createUser({ createdAt: old() });
    const storage = t.get(StorageService);
    const big = await storage.save(randomBytes(30_000), 'png', 'image/png');
    const tiny = await storage.save(randomBytes(500), 'jpg', 'image/jpeg');

    const before = await t.http.post(`/prompts/${p.id}/comments`).set(u.auth).send({ kind: 'result', mediaUrl: big.url });
    expect(before.body.code).toBe('RESULT_NOT_ALLOWED');
    await t.http.post(`/prompts/${p.id}/copy`).set(u.auth).expect(200);

    expect((await t.http.post(`/prompts/${p.id}/comments`).set(u.auth).send({ kind: 'result' })).body.code).toBe('MEDIA_REQUIRED');
    expect((await t.http.post(`/prompts/${p.id}/comments`).set(u.auth).send({ kind: 'result', mediaUrl: 'https://evil.example/x.png' })).body.code).toBe('MEDIA_INVALID');

    const good = await t.http.post(`/prompts/${p.id}/comments`).set(u.auth).send({ kind: 'result', mediaUrl: big.url, text: 'Natijam' });
    expect(good.body.comment).toMatchObject({ status: 'visible', mediaUrl: big.url, mediaFromPromtis: false });
    const bad = await t.http.post(`/prompts/${p.id}/comments`).set(u.auth).send({ kind: 'result', mediaUrl: tiny.url });
    expect(bad.body.comment.status).toBe('rejected');

    const detail = await t.http.get(`/prompts/${p.id}`);
    expect(detail.body.userResults).toEqual([{ id: good.body.comment.id, mediaUrl: big.url, fromPromtis: false }]);
    expect(detail.body.stats.resultsCount).toBe(1);
  });

  test('author replies carry the author flag and nest under the comment', async () => {
    const p = await mkPrompt();
    const u = await t.createUser({ createdAt: old() });
    const c = await t.http.post(`/prompts/${p.id}/comments`).set(u.auth).send({ text: 'Qaysi modelda yaxshiroq ishlaydi?' });
    const reply = await t.http.post(`/prompts/${p.id}/comments`).set(author.auth).send({ text: 'Kling 1.5 da eng yaxshisi', parentId: c.body.comment.id });
    expect(reply.status).toBe(201);
    expect(reply.body.comment).toMatchObject({ isAuthor: true, parentId: c.body.comment.id });
    const list = await t.http.get(`/prompts/${p.id}/comments`);
    expect(list.body.items).toHaveLength(1);
    expect(list.body.items[0].replies).toHaveLength(1);
    expect(list.body.items[0].replies[0].isAuthor).toBe(true);
    expect(list.body.counts).toMatchObject({ all: 1, comment: 1 });
    expect((await t.http.post(`/prompts/${p.id}/comments`).set(u.auth).send({ text: 'reply to reply here', parentId: reply.body.comment.id })).body.code).toBe('PARENT_INVALID');
  });
});

describe('ratings', () => {
  test('only users who used it; author cannot rate; weighted Bayesian; one rating per user (re-rate updates)', async () => {
    const p = await mkPrompt();
    const u = await t.createUser({ createdAt: old() });
    expect((await t.http.post(`/prompts/${p.id}/rating`).set(u.auth).send({ stars: 5 })).body.code).toBe('RATING_NOT_ALLOWED');
    expect((await t.http.post(`/prompts/${p.id}/rating`).set(author.auth).send({ stars: 5 })).body.code).toBe('OWN_PROMPT');

    await t.http.post(`/prompts/${p.id}/copy`).set(u.auth);
    const r = await t.http.post(`/prompts/${p.id}/rating`).set(u.auth).send({ stars: 5 });
    expect(r.status).toBe(200);
    // copier weight 0.5: (5*4 + 0.5*5) / 5.5 = 4.09
    expect(r.body).toEqual({ myRating: 5, ratingAvg: 4.09, ratingCount: 1 });
    const again = await t.http.post(`/prompts/${p.id}/rating`).set(u.auth).send({ stars: 1 });
    expect(again.body).toEqual({ myRating: 1, ratingAvg: 3.73, ratingCount: 1 }); // (20 + 0.5) / 5.5
    expect(await t.db.select().from(comments).where(eq(comments.kind, 'rating'))).toHaveLength(1);
    expect((await t.http.get(`/prompts/${p.id}`).set(u.auth)).body.me.myRating).toBe(1);
    expect((await t.http.post(`/prompts/${p.id}/rating`).set(u.auth).send({ stars: 6 })).status).toBe(400);
  });

  test('new accounts weigh 0.3; buyers 1.0; seeded aggregate is kept as a baseline', async () => {
    const p = await mkPrompt({ kind: 'open_paid', priceCredits: 5, ratingAvg: 4.9, ratingCount: 214 });
    const buyer = await t.createUser({ createdAt: old() });
    await t.get(WalletService).grant(buyer.userId, 5, 'cash', 'topup', 'k1');
    await t.http.post(`/prompts/${p.id}/purchase`).set(buyer.auth).send({});
    const r = await t.http.post(`/prompts/${p.id}/rating`).set(buyer.auth).send({ stars: 1 });
    expect(r.body.ratingCount).toBe(215);
    expect(r.body.ratingAvg).toBeCloseTo((20 + 214 * 4.9 + 1) / (5 + 214 + 1), 2);
    const [row] = await t.db.select().from(comments).where(eq(comments.kind, 'rating'));
    expect(row!.weight).toBe(1);

    const p2 = await mkPrompt();
    const newbie = await t.createUser(); // created now
    await t.http.post(`/prompts/${p2.id}/copy`).set(newbie.auth);
    const r2 = await t.http.post(`/prompts/${p2.id}/rating`).set(newbie.auth).send({ stars: 5 });
    expect(r2.body.ratingAvg).toBe(Math.round(((20 + 1.5) / 5.3) * 100) / 100);
  });
});

describe('reports', () => {
  /** established reporter: account >= 7 days old with prior activity (a comment) */
  async function trustedUser(promptId: string) {
    const u = await t.createUser({ createdAt: old() });
    await t.db.insert(comments).values({ promptId, userId: u.userId, kind: 'comment', text: 'oldingi izoh', status: 'hidden' });
    return u;
  }
  test('3 distinct reporters hide a prompt; duplicates do not count', async () => {
    const p = await mkPrompt();
    const users = await Promise.all([1, 2, 3].map(() => trustedUser(p.id)));
    const r1 = await t.http.post(`/prompts/${p.id}/report`).set(users[0]!.auth).send({ reason: 'spam' });
    expect(r1.body).toEqual({ reported: true, hidden: false });
    await t.http.post(`/prompts/${p.id}/report`).set(users[0]!.auth).send({ reason: 'spam' });
    expect((await t.http.post(`/prompts/${p.id}/report`).set(users[1]!.auth).send({ reason: 'leak' })).body.hidden).toBe(false);
    expect((await t.http.post(`/prompts/${p.id}/report`).set(users[2]!.auth).send({ reason: 'other', details: 'x' })).body.hidden).toBe(true);
    expect((await t.http.get(`/prompts/${p.id}`)).status).toBe(404);
    expect((await t.http.get('/prompts')).body.total).toBe(0);
    expect((await t.http.post(`/prompts/${p.id}/report`).set(users[0]!.auth).send({ reason: 'nope' })).status).toBe(400);
  });

  test('3 reports hide a comment; own comment cannot be reported', async () => {
    const p = await mkPrompt();
    const u = await t.createUser({ createdAt: old() });
    const c = await t.http.post(`/prompts/${p.id}/comments`).set(u.auth).send({ text: 'Oddiy izoh matni shu yerda' });
    const id = c.body.comment.id;
    expect((await t.http.post(`/prompts/comments/${id}/report`).set(u.auth).send({ reason: 'spam' })).body.code).toBe('OWN_TARGET');
    const reporters = await Promise.all([1, 2, 3].map(() => trustedUser(p.id)));
    const results = [];
    for (const r of reporters) results.push((await t.http.post(`/prompts/comments/${id}/report`).set(r.auth).send({ reason: 'offensive' })).body.hidden);
    expect(results).toEqual([false, false, true]);
    expect((await t.http.get(`/prompts/${p.id}/comments`)).body.items).toHaveLength(0);
  });
});

describe('related', () => {
  test('similar prefers same niche; author prompts exclude the current one', async () => {
    const p = await mkPrompt({ niche: 'food', type: 'video' });
    await mkPrompt({ title: 'Same niche', niche: 'food', type: 'image' });
    await mkPrompt({ title: 'Same type', niche: 'beauty', type: 'video' });
    const other = await t.createUser();
    await mkPrompt({ title: 'Unrelated', niche: 'beauty', type: 'text', authorId: other.userId });
    const sim = await t.http.get(`/prompts/${p.id}/similar`);
    expect(sim.body.items.map((x: { title: string }) => x.title)).toEqual(['Same niche', 'Same type']);
    const mine = await t.http.get(`/prompts/${p.id}/author-prompts?limit=10`);
    expect(mine.body.items.map((x: { title: string }) => x.title).sort()).toEqual(['Same niche', 'Same type']);
  });
});
