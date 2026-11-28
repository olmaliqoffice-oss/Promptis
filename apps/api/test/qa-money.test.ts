/**
 * QA (2026-11-29) Area 1 - money & concurrency torture. Findings are documented in
 * docs/qa/2026-11-29-backend.md; tests marked `test.fails` expose a real bug (flip when fixed).
 */
import { afterEach, beforeEach, describe, expect, test } from 'vitest';
import { eq, sql } from 'drizzle-orm';
import {
  creatorEarnings,
  creatorProfiles,
  creditHolds,
  creditPackages,
  ledgerEntries,
  musicTracks,
  payments,
  payouts,
  promoCodes,
  promptPurchases,
  prompts,
  templates,
  videoProjects,
  voices,
} from '../src/db/schema';
import { PaymentsService } from '../src/payments/payments.service';
import { creatorAmount, SHARE_DEFAULT, SHARE_VIA_REF } from '../src/prompts/purchase.service';
import { JobQueue } from '../src/jobs/jobs.service';
import { StudioRenderer } from '../src/studio/studio.render';
import { TelegramService } from '../src/telegram/telegram.service';
import { BotApi } from '../src/telegram/bot-api';
import { WalletService } from '../src/wallet/wallet.service';
import { createTestApp, type TestApp } from './app';

let t: TestApp;
let renderShouldFail = false;
beforeEach(async () => {
  t = await createTestApp();
  renderShouldFail = false;
  t.get(StudioRenderer).render = async (input) => {
    if (renderShouldFail) throw new Error('chrome crashed');
    return { durationS: input.props.scenes.reduce((n, s) => n + s.durationS, 0), sizeBytes: 1 };
  };
});
afterEach(async () => t.close());

const wallet = () => t.get(WalletService);
async function fund(userId: string, cash: number, bonus = 0) {
  if (cash) await wallet().grant(userId, cash, 'cash', 'topup', `qa:cash:${userId}:${Math.random()}`);
  if (bonus) await wallet().grant(userId, bonus, 'bonus', 'bonus', `qa:bonus:${userId}:${Math.random()}`);
}
async function paidPrompt(authorId: string | null, price = 50) {
  const [p] = await t.db
    .insert(prompts)
    .values({ authorId, title: `Pullik prompt ${Math.random()}`, body: `secret body ${Math.random()} alpha beta gamma delta epsilon`, type: 'image', kind: 'open_paid', priceCredits: price, status: 'published' })
    .returning();
  return p!;
}
async function catalog() {
  const [tpl] = await t.db.insert(templates).values({ slug: 'flat-2d', name: 'Flat 2D', category: 'multik', kind: 'template', pricePer30s: 50 }).returning();
  const [voice] = await t.db.insert(voices).values({ provider: 'mock', providerVoiceId: 'mock-madina', name: 'Madina', language: 'uz', gender: 'female', tone: 'Jonli', recommended: true }).returning();
  const [music] = await t.db.insert(musicTracks).values({ slug: 'akustik', name: 'Akustik', recommended: true }).returning();
  return { tpl: tpl!, voice: voice!, music: music! };
}
async function scripted(auth: { Authorization: string }, templateId?: string) {
  const c = await t.http.post('/studio/projects').set(auth).send({ source: 'idea', idea: 'Toshkentda yangi kafe ochildi', templateId });
  const s = await t.http.post(`/studio/projects/${c.body.id}/script`).set(auth);
  expect(s.status).toBe(200);
  return c.body.id as string;
}
const balance = (userId: string) => wallet().getBalance(userId);
async function pumpJobs(times = 5) {
  for (let i = 0; i < times; i++) {
    await t.db.execute(sql`update jobs set run_after = now() where status = 'queued'`);
    await t.get(JobQueue).runOnce();
  }
}

describe('prompt purchase concurrency', () => {
  test('20 parallel purchases of one paid prompt: charged once, one earning, one sale', async () => {
    const author = await t.createUser();
    const p = await paidPrompt(author.userId, 50);
    const buyer = await t.createUser();
    await fund(buyer.userId, 500);
    const rs = await Promise.all(Array.from({ length: 20 }, () => t.http.post(`/prompts/${p.id}/purchase`).set(buyer.auth).send({})));
    expect(rs.every((r) => r.status === 201 || r.status === 200)).toBe(true);
    expect(rs.filter((r) => r.body.alreadyOwned === false)).toHaveLength(1);
    expect((await balance(buyer.userId)).cash).toBe(450);
    expect(await t.db.select().from(promptPurchases).where(eq(promptPurchases.userId, buyer.userId))).toHaveLength(1);
    const earn = await t.db.select().from(creatorEarnings).where(eq(creatorEarnings.promptId, p.id));
    expect(earn).toHaveLength(1);
    expect(earn[0]!.amount).toBe(40);
    const [row] = await t.db.select().from(prompts).where(eq(prompts.id, p.id));
    expect(row!.salesCount).toBe(1);
  });

  test('buyers with balance for exactly 1 purchase: only the funded one succeeds, nobody goes negative', async () => {
    const p = await paidPrompt(null, 50);
    const buyers = await Promise.all(Array.from({ length: 6 }, () => t.createUser()));
    await fund(buyers[0]!.userId, 50);
    for (const b of buyers.slice(1)) await fund(b.userId, 49);
    const rs = await Promise.all(buyers.map((b) => t.http.post(`/prompts/${p.id}/purchase`).set(b.auth).send({})));
    expect(rs.filter((r) => r.status === 200)).toHaveLength(1);
    for (const r of rs.filter((x) => x.status !== 200)) expect(r.body.code).toBe('INSUFFICIENT_FUNDS');
    for (const b of buyers) expect((await balance(b.userId)).available).toBeGreaterThanOrEqual(0);
  });

  test('bonus credits are never spent on a marketplace purchase', async () => {
    const p = await paidPrompt(null, 50);
    const u = await t.createUser();
    await fund(u.userId, 10, 1000);
    const r = await t.http.post(`/prompts/${p.id}/purchase`).set(u.auth).send({});
    expect(r.status).toBe(402);
    expect(r.body.code).toBe('INSUFFICIENT_FUNDS');
    expect((await balance(u.userId)).bonus).toBe(1000);
    await fund(u.userId, 40);
    expect((await t.http.post(`/prompts/${p.id}/purchase`).set(u.auth).send({})).status).toBe(200);
    expect(await balance(u.userId)).toMatchObject({ cash: 0, bonus: 1000 });
  });

  test('author cannot buy own prompt; free/closed prompts cannot be purchased', async () => {
    const a = await t.createUser();
    const p = await paidPrompt(a.userId);
    await fund(a.userId, 500);
    expect((await t.http.post(`/prompts/${p.id}/purchase`).set(a.auth).send({})).body.code).toBe('OWN_PROMPT');
    const [free] = await t.db.insert(prompts).values({ title: 'Bepul prompt uchun', body: 'x'.repeat(30), type: 'text', kind: 'free', status: 'published' }).returning();
    const [closed] = await t.db.insert(prompts).values({ title: 'Yopiq retsept uchun', body: 'y'.repeat(30), type: 'video', kind: 'closed_recipe', authorFeeCredits: 5, status: 'published' }).returning();
    const b = await t.createUser();
    await fund(b.userId, 500);
    expect((await t.http.post(`/prompts/${free!.id}/purchase`).set(b.auth).send({})).status).toBe(400);
    expect((await t.http.post(`/prompts/${closed!.id}/purchase`).set(b.auth).send({})).status).toBe(400);
  });

  test('80/95 split rounding never creates or loses credits (property, gross 1..5000)', () => {
    for (const share of [SHARE_DEFAULT, SHARE_VIA_REF]) {
      for (let gross = 1; gross <= 5000; gross++) {
        const creator = creatorAmount(gross, share);
        expect(Number.isInteger(creator)).toBe(true);
        expect(creator).toBeGreaterThanOrEqual(0);
        expect(creator).toBeLessThanOrEqual(gross);
        expect(creator).toBeLessThanOrEqual((gross * share) / 100);
        expect((gross * share) / 100 - creator).toBeLessThan(1);
      }
    }
  });

  test('purchase via a stranger ref pays 80% (price 33 -> 26)', async () => {
    const a = await t.createUser();
    const p = await paidPrompt(a.userId, 33);
    const b1 = await t.createUser();
    await fund(b1.userId, 100);
    expect((await t.http.post(`/prompts/${p.id}/purchase`).set(b1.auth).send({ ref: 'STRANGER' })).status).toBe(200);
    const earn = await t.db.select().from(creatorEarnings).where(eq(creatorEarnings.promptId, p.id));
    expect(earn.map((e) => e.amount)).toEqual([26]);
  });
});

describe('payments exactly-once', () => {
  async function pkg() {
    const [p] = await t.db.insert(creditPackages).values({ slug: 'qa', name: 'QA', credits: 100, bonusCredits: 20, priceUzs: 15000, priceStars: 150, sort: 1 }).returning();
    return p!;
  }

  test('20 parallel markPaid on one payment grants exactly once', async () => {
    const u = await t.createUser();
    const pk = await pkg();
    const [row] = await t.db.insert(payments).values({ userId: u.userId, provider: 'click', packageId: pk.id, amount: 15000, currency: 'UZS', credits: 100, bonusCredits: 20 }).returning();
    const svc = t.get(PaymentsService);
    const rs = await Promise.all(Array.from({ length: 20 }, () => svc.markPaid(row!.id, { externalId: 'tx-1' })));
    expect(rs.filter((r) => r.newlyPaid)).toHaveLength(1);
    expect(await balance(u.userId)).toMatchObject({ cash: 100, bonus: 20 });
    expect(await t.db.select().from(ledgerEntries).where(eq(ledgerEntries.userId, u.userId))).toHaveLength(2);
  });

  test('20 parallel test-provider checkouts each credit once; sum is exact', async () => {
    const u = await t.createUser();
    const pk = await pkg();
    const rs = await Promise.all(Array.from({ length: 20 }, () => t.http.post('/wallet/checkout').set(u.auth).send({ packageId: pk.id, provider: 'test' })));
    expect(rs.every((r) => r.status === 200 && r.body.payment.status === 'paid')).toBe(true);
    expect(await balance(u.userId)).toMatchObject({ cash: 2000, bonus: 400 });
  });

  test('stars successful_payment delivered 10x in parallel grants once', async () => {
    t.get(BotApi).useTransport(async (method) => (method === 'createInvoiceLink' ? 'https://t.me/$i' : method === 'getMe' ? { username: 'B' } : true));
    const u = await t.createUser();
    const pk = await pkg();
    const [row] = await t.db.insert(payments).values({ userId: u.userId, provider: 'stars', packageId: pk.id, amount: 150, currency: 'XTR', credits: 100, bonusCredits: 20 }).returning();
    const sp = { currency: 'XTR', total_amount: 150, invoice_payload: row!.id, telegram_payment_charge_id: 'chg-qa' };
    const tg = t.get(TelegramService);
    await Promise.all(
      Array.from({ length: 10 }, (_, i) => tg.handleUpdate({ update_id: 100 + i, message: { message_id: 1, chat: { id: 5 }, from: { id: 5 }, successful_payment: sp } })),
    );
    expect(await balance(u.userId)).toMatchObject({ cash: 100, bonus: 20 });
  });

  test('amount/currency mismatch does not credit', async () => {
    const u = await t.createUser();
    const pk = await pkg();
    const [row] = await t.db.insert(payments).values({ userId: u.userId, provider: 'click', packageId: pk.id, amount: 15000, currency: 'UZS', credits: 100, bonusCredits: 0 }).returning();
    await expect(t.get(PaymentsService).markPaid(row!.id, { expect: { amount: 1, currency: 'UZS' } })).rejects.toMatchObject({ code: 'PAYMENT_AMOUNT_MISMATCH' });
    await expect(t.get(PaymentsService).markPaid(row!.id, { expect: { amount: 15000, currency: 'XTR' } })).rejects.toMatchObject({ code: 'PAYMENT_AMOUNT_MISMATCH' });
    expect((await balance(u.userId)).cash).toBe(0);
  });

  test("cannot fetch another user's payment", async () => {
    const a = await t.createUser();
    const b = await t.createUser();
    const pk = await pkg();
    const r = await t.http.post('/wallet/checkout').set(a.auth).send({ packageId: pk.id, provider: 'test' });
    expect((await t.http.get(`/wallet/payments/${r.body.payment.id}`).set(b.auth)).status).toBe(404);
  });

  test('promo code: parallel redemption by one user credits once; maxUses respected', async () => {
    await t.db.insert(promoCodes).values({ code: 'QA10', bonusCredits: 10, maxUses: 3 });
    const u = await t.createUser();
    const rs = await Promise.all(Array.from({ length: 10 }, () => t.http.post('/wallet/promo').set(u.auth).send({ code: 'qa10' })));
    expect(rs.filter((r) => r.status === 200)).toHaveLength(1);
    expect((await balance(u.userId)).bonus).toBe(10);
    const users = await Promise.all(Array.from({ length: 6 }, () => t.createUser()));
    const rs2 = await Promise.all(users.map((x) => t.http.post('/wallet/promo').set(x.auth).send({ code: 'QA10' })));
    expect(rs2.filter((r) => r.status === 200)).toHaveLength(2);
  });
});

describe('studio money', () => {
  test('20 parallel generates of ONE project: charged once', async () => {
    const { tpl } = await catalog();
    const u = await t.createUser();
    await fund(u.userId, 1000);
    const id = await scripted(u.auth, tpl.id);
    const rs = await Promise.all(Array.from({ length: 20 }, () => t.http.post(`/studio/projects/${id}/generate`).set(u.auth)));
    expect(rs.filter((r) => r.status === 202)).toHaveLength(1);
    expect(rs.filter((r) => r.status === 409)).toHaveLength(19);
    const holds = await t.db.select().from(creditHolds).where(eq(creditHolds.userId, u.userId));
    expect(holds).toHaveLength(1);
  });

  test('6 projects generated in parallel with funds for 2: never overspends', async () => {
    const { tpl } = await catalog();
    const u = await t.createUser();
    await fund(u.userId, 100);
    const ids: string[] = [];
    for (let i = 0; i < 6; i++) ids.push(await scripted(u.auth, tpl.id));
    const rs = await Promise.all(ids.map((id) => t.http.post(`/studio/projects/${id}/generate`).set(u.auth)));
    expect(rs.filter((r) => r.status === 202)).toHaveLength(2);
    expect(rs.filter((r) => r.status === 402)).toHaveLength(4);
    expect((await balance(u.userId)).available).toBe(0);
  });

  test.fails('QA-M1: a 402 on generate leaves the project in draft at its old step (not step 6)', async () => {
    const { tpl } = await catalog();
    const u = await t.createUser();
    const id = await scripted(u.auth, tpl.id);
    const r = await t.http.post(`/studio/projects/${id}/generate`).set(u.auth);
    expect(r.status).toBe(402);
    const [p] = await t.db.select().from(videoProjects).where(eq(videoProjects.id, id));
    expect(p!.status).toBe('draft');
    expect(p!.step).toBeLessThan(6);
  });

  test('failed render (all attempts) releases the hold and restores balance; retry charges once', async () => {
    const { tpl } = await catalog();
    const u = await t.createUser();
    await fund(u.userId, 200);
    const id = await scripted(u.auth, tpl.id);
    expect((await t.http.post(`/studio/projects/${id}/generate`).set(u.auth)).status).toBe(202);
    expect((await balance(u.userId)).reserved).toBe(50);
    renderShouldFail = true;
    await pumpJobs();
    const [p] = await t.db.select().from(videoProjects).where(eq(videoProjects.id, id));
    expect(p!.status).toBe('failed');
    expect(await balance(u.userId)).toMatchObject({ cash: 200, reserved: 0, available: 200 });
    renderShouldFail = false;
    expect((await t.http.post(`/studio/projects/${id}/generate`).set(u.auth)).status).toBe(202);
    await t.get(JobQueue).drain();
    expect(await balance(u.userId)).toMatchObject({ cash: 150, reserved: 0 });
  });

  test('bonus is spent first on studio (40 bonus + 10 cash for a 50 video)', async () => {
    const { tpl } = await catalog();
    const u = await t.createUser();
    await fund(u.userId, 30, 40);
    const id = await scripted(u.auth, tpl.id);
    expect((await t.http.post(`/studio/projects/${id}/generate`).set(u.auth)).status).toBe(202);
    const [h] = await t.db.select().from(creditHolds).where(eq(creditHolds.userId, u.userId));
    expect(h).toMatchObject({ bonus: 40, cash: 10 });
  });

  test.fails('QA-M2: 8 scenes x 30 s (240 s of video) must be priced for 240 s, not capped at 120 s', async () => {
    const { tpl } = await catalog();
    const u = await t.createUser();
    const c = await t.http.post('/studio/projects').set(u.auth).send({
      source: 'idea',
      idea: 'uzun video',
      templateId: tpl.id,
      script: { hooks: [], scenes: Array.from({ length: 8 }, (_, i) => ({ voiceover: `Sahna ${i}`, on_screen_text: 'x', visual: 'visual long', duration_s: 30 })) },
    });
    expect(c.status).toBe(201);
    const q = await t.http.get(`/studio/projects/${c.body.id}/quote`).set(u.auth);
    expect(q.body.durationS).toBeGreaterThanOrEqual(240);
  });

  test('rerender costs 20%, one of parallel calls wins; free regen once per day', async () => {
    const { tpl } = await catalog();
    const u = await t.createUser();
    await fund(u.userId, 500);
    const id = await scripted(u.auth, tpl.id);
    expect((await t.http.post(`/studio/projects/${id}/rerender`).set(u.auth)).status).toBe(409);
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth);
    await t.get(JobQueue).drain();
    const before = (await balance(u.userId)).cash;
    const rs = await Promise.all(Array.from({ length: 10 }, () => t.http.post(`/studio/projects/${id}/rerender`).set(u.auth)));
    expect(rs.filter((r) => r.status === 202)).toHaveLength(1);
    await t.get(JobQueue).drain();
    expect(before - (await balance(u.userId)).cash).toBe(10);
    const g = await Promise.all(Array.from({ length: 10 }, () => t.http.post(`/studio/projects/${id}/regenerate`).set(u.auth)));
    expect(g.filter((r) => r.status === 202)).toHaveLength(1);
    await t.get(JobQueue).drain();
    expect((await t.http.post(`/studio/projects/${id}/regenerate`).set(u.auth)).status).toBe(429);
    expect((await balance(u.userId)).reserved).toBe(0);
  });

  test('failed re-render keeps the finished video and refunds the 20%', async () => {
    const { tpl } = await catalog();
    const u = await t.createUser();
    await fund(u.userId, 500);
    const id = await scripted(u.auth, tpl.id);
    await t.http.post(`/studio/projects/${id}/generate`).set(u.auth);
    await t.get(JobQueue).drain();
    const cash = (await balance(u.userId)).cash;
    renderShouldFail = true;
    await t.http.post(`/studio/projects/${id}/rerender`).set(u.auth);
    await pumpJobs();
    const [p] = await t.db.select().from(videoProjects).where(eq(videoProjects.id, id));
    expect(p!.status).toBe('done');
    expect(p!.outputUrl).toBeTruthy();
    expect(await balance(u.userId)).toMatchObject({ cash, reserved: 0 });
  });
});

describe('free-quota races', () => {
  test('QA-M3 (no race on PGlite; re-check on real Postgres): 30 parallel script generations must stay within the 20/day free limit', async () => {
    const u = await t.createUser();
    const ids: string[] = [];
    for (let i = 0; i < 30; i++) {
      const c = await t.http.post('/studio/projects').set(u.auth).send({ source: 'idea', idea: `kafe goyasi raqami ${i}` });
      ids.push(c.body.id);
    }
    const rs = await Promise.all(ids.map((id) => t.http.post(`/studio/projects/${id}/script`).set(u.auth)));
    expect(rs.filter((r) => r.status === 200).length).toBeLessThanOrEqual(20);
  });
});

describe('payouts', () => {
  async function creatorWithEarnings(avail: number) {
    const u = await t.createUser({ displayName: 'Cr' });
    await t.http.post('/creator/apply').set(u.auth).send({ acceptTerms: true, displayName: 'Cr', country: 'UZ', payoutMethod: 'card', payoutNumber: '8600 1234 5678 4417' });
    const buyer = await t.createUser();
    const [p] = await t.db.insert(prompts).values({ authorId: u.userId, title: `Sotilgan ${Math.random()}`, body: `b ${Math.random()}`, type: 'image', kind: 'open_paid', priceCredits: 20, status: 'published' }).returning();
    const [pp] = await t.db.insert(promptPurchases).values({ userId: buyer.userId, promptId: p!.id, priceCredits: 20 }).returning();
    await t.db.insert(creatorEarnings).values({ creatorId: u.userId, promptId: p!.id, purchaseId: pp!.id, gross: avail, sharePct: 80, amount: avail, status: 'pending', availableAt: new Date(Date.now() - 1000) });
    return u;
  }

  test('exact-available edge: min ok, available+1 rejected, 20 parallel requests -> one payout', async () => {
    const u = await creatorWithEarnings(1500);
    const send = (amount: unknown) => t.http.post('/creator/payouts').set(u.auth).send({ amount });
    expect((await send(999)).body.code).toBe('PAYOUT_MIN');
    expect((await send(1501)).body.code).toBe('INSUFFICIENT_EARNINGS');
    const rs = await Promise.all(Array.from({ length: 20 }, () => send(1500)));
    expect(rs.filter((r) => r.status === 201)).toHaveLength(1);
    expect(await t.db.select().from(payouts).where(eq(payouts.creatorId, u.userId))).toHaveLength(1);
    const rows = await t.db.select().from(creatorEarnings).where(eq(creatorEarnings.creatorId, u.userId));
    expect(rows.filter((r) => r.status === 'available')).toHaveLength(0);
  });

  test('14-day hold boundary: pending cannot be withdrawn, ok once availableAt passed', async () => {
    const u = await creatorWithEarnings(1000);
    await t.db.update(creatorEarnings).set({ status: 'pending', availableAt: new Date(Date.now() + 60_000) }).where(eq(creatorEarnings.creatorId, u.userId));
    expect((await t.http.post('/creator/payouts').set(u.auth).send({ amount: 1000 })).body.code).toBe('INSUFFICIENT_EARNINGS');
    await t.db.update(creatorEarnings).set({ availableAt: new Date(Date.now() - 1) }).where(eq(creatorEarnings.creatorId, u.userId));
    expect((await t.http.post('/creator/payouts').set(u.auth).send({ amount: 1000 })).status).toBe(201);
  });

  test('weird amounts are 4xx, never 500, and create no payout', async () => {
    const u = await creatorWithEarnings(1500);
    for (const amount of [-1, 0, 1.5, 1e21, '1000', null, 'abc', Number.MAX_SAFE_INTEGER + 2, [1000], { a: 1 }]) {
      const r = await t.http.post('/creator/payouts').set(u.auth).send({ amount });
      expect(r.status, JSON.stringify(amount)).toBeLessThan(500);
      expect(r.status, JSON.stringify(amount)).toBeGreaterThanOrEqual(400);
    }
    expect((await t.db.select().from(payouts).where(eq(payouts.creatorId, u.userId))).length).toBe(0);
  });

  test('blocked creator cannot withdraw', async () => {
    const u = await creatorWithEarnings(1500);
    await t.db.update(creatorProfiles).set({ status: 'blocked' }).where(eq(creatorProfiles.userId, u.userId));
    expect((await t.http.post('/creator/payouts').set(u.auth).send({ amount: 1000 })).status).toBe(403);
  });
});
