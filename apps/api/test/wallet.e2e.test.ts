import { createHash } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { clickSign } from '../src/payments/click';
import { PaymentsService, SUB_GRANT_JOB } from '../src/payments/payments.service';
import { addMonths } from '../src/payments/subscriptions';
import { authIdentities, creditPackages, jobs, notifications, payments, plans, promoCodes, subscriptions, users } from '../src/db/schema';
import { JobQueue } from '../src/jobs/jobs.service';
import { BotApi } from '../src/telegram/bot-api';
import { TelegramService } from '../src/telegram/telegram.service';
import { WalletService } from '../src/wallet/wallet.service';
import { createTestApp, type TestApp } from './app';

let t: TestApp;
const click = { clickServiceId: '111', clickMerchantId: '222', clickSecretKey: 'click-secret', paymeMerchantId: 'pm-merchant', paymeSecretKey: 'payme-key' };
beforeEach(async () => {
  t = await createTestApp({ payments: click });
});
afterEach(async () => t.close());

async function seedCatalog() {
  const [pkg] = await t.db.insert(creditPackages).values({ slug: 'mini', name: 'Mini', credits: 100, bonusCredits: 20, priceUzs: 15000, priceStars: 150, sort: 1 }).returning();
  const [free] = await t.db.insert(plans).values({ slug: 'free', name: 'Bepul', priceUzs: 0, priceStars: 0, monthlyCredits: 0, sort: 0 }).returning();
  const [pro] = await t.db.insert(plans).values({ slug: 'pro', name: 'Pro', priceUzs: 100000, priceStars: 1000, monthlyCredits: 500, sort: 2 }).returning();
  return { pkg: pkg!, free: free!, pro: pro! };
}
const balance = (id: string) => t.get(WalletService).getBalance(id);

describe('catalog + test checkout', () => {
  it('lists packages and plans with providers', async () => {
    const { pkg } = await seedCatalog();
    const r = await t.http.get('/wallet/packages');
    expect(r.status).toBe(200);
    expect(r.body.items[0]).toMatchObject({ id: pkg.id, credits: 100, bonusCredits: 20, approxVideos: 2 });
    expect(r.body.providers.find((p: { id: string }) => p.id === 'test').enabled).toBe(true);
    expect(r.body.providers.find((p: { id: string }) => p.id === 'stars').enabled).toBe(false);
    const p = await t.http.get('/wallet/plans');
    expect(p.body.items.map((x: { slug: string }) => x.slug)).toEqual(['free', 'pro']);
    expect(p.body.items[1].yearly.perMonthUzs).toBe(80000);
    expect(p.body.current).toBeNull();
  });

  it('grants cash + bonus once, even when markPaid replays', async () => {
    const { pkg } = await seedCatalog();
    const u = await t.createUser();
    const r = await t.http.post('/wallet/checkout').set(u.auth).send({ packageId: pkg.id, provider: 'test' });
    expect(r.status).toBe(200);
    expect(r.body.payment.status).toBe('paid');
    expect(await balance(u.userId)).toMatchObject({ cash: 100, bonus: 20 });
    const again = await t.get(PaymentsService).markPaid(r.body.payment.id);
    expect(again.newlyPaid).toBe(false);
    expect(await balance(u.userId)).toMatchObject({ cash: 100, bonus: 20 });
    const tx = await t.http.get('/wallet/transactions').set(u.auth);
    expect(tx.body.items.map((i: { title: string }) => i.title).sort()).toEqual(['Kredit paketi', 'Paket bonusi']);
    const n = await t.db.select().from(notifications).where(eq(notifications.userId, u.userId));
    expect(n).toHaveLength(1);
  });

  it('concurrent markPaid grants once', async () => {
    const { pkg } = await seedCatalog();
    const u = await t.createUser();
    const svc = t.get(PaymentsService);
    const [row] = await t.db.insert(payments).values({ userId: u.userId, provider: 'click', packageId: pkg.id, amount: 15000, currency: 'UZS', credits: 100, bonusCredits: 20 }).returning();
    const rs = await Promise.all([svc.markPaid(row!.id), svc.markPaid(row!.id), svc.markPaid(row!.id)]);
    expect(rs.filter((r) => r.newlyPaid)).toHaveLength(1);
    expect(await balance(u.userId)).toMatchObject({ cash: 100, bonus: 20 });
  });

  it('rejects bad input and unknown packages', async () => {
    const u = await t.createUser();
    expect((await t.http.post('/wallet/checkout').send({ packageId: 'x', provider: 'test' })).status).toBe(401);
    expect((await t.http.post('/wallet/checkout').set(u.auth).send({ provider: 'test' })).status).toBe(400);
    const r = await t.http.post('/wallet/checkout').set(u.auth).send({ packageId: 'nope', provider: 'test' });
    expect(r.status).toBe(404);
    const s = await t.http.post('/wallet/checkout').set(u.auth).send({ packageId: 'nope', provider: 'stars' });
    expect(s.body.code).toBe('PROVIDER_DISABLED');
  });
});

describe('referral', () => {
  it('pays both sides on the first paid payment only', async () => {
    const { pkg } = await seedCatalog();
    const inviter = await t.createUser();
    const [row] = await t.db.select({ code: users.referralCode }).from(users).where(eq(users.id, inviter.userId));
    const friend = await t.createUser({ referredBy: inviter.userId, displayName: 'Ali' });
    await t.http.post('/wallet/checkout').set(friend.auth).send({ packageId: pkg.id, provider: 'test' });
    await t.http.post('/wallet/checkout').set(friend.auth).send({ packageId: pkg.id, provider: 'test' });
    expect((await balance(inviter.userId)).bonus).toBe(30);
    expect((await balance(friend.userId)).bonus).toBe(20 * 2 + 30);
    const ref = await t.http.get('/wallet/referral').set(inviter.auth);
    expect(ref.body.code).toBe(row!.code);
    expect(ref.body.stats).toEqual({ invited: 1, active: 1, earned: 30 });
    expect(ref.body.friends[0]).toMatchObject({ name: 'Ali', active: true, bonus: 30 });
  });
});

describe('subscriptions', () => {
  it('grants month 0 now, schedules the next, and expires after the period', async () => {
    const { pro } = await seedCatalog();
    const u = await t.createUser();
    const r = await t.http.post('/wallet/checkout').set(u.auth).send({ planId: pro.id, provider: 'test', billing: 'yearly' });
    expect(r.status).toBe(200);
    expect(r.body.payment.amount).toBe(80000 * 12);
    expect((await balance(u.userId)).cash).toBe(500);
    const [sub] = await t.db.select().from(subscriptions).where(eq(subscriptions.userId, u.userId));
    expect(sub!.periodEnd.getTime()).toBeGreaterThan(addMonths(new Date(), 11).getTime());
    const w = await t.http.get('/wallet').set(u.auth);
    expect(w.body.plan.slug).toBe('pro');

    const svc = t.get(PaymentsService);
    const later = addMonths(sub!.periodStart, 1);
    await svc.grantSubscriptionPeriod(sub!.id, 1, later);
    await svc.grantSubscriptionPeriod(sub!.id, 1, later); // replay
    expect((await balance(u.userId)).cash).toBe(1000);
    const queued = await t.db.select().from(jobs).where(eq(jobs.type, SUB_GRANT_JOB));
    expect(queued.map((j) => j.dedupeKey).sort()).toEqual([`sub:${sub!.id}:1`, `sub:${sub!.id}:2`].sort());

    await svc.grantSubscriptionPeriod(sub!.id, 12, addMonths(sub!.periodStart, 12));
    const [done] = await t.db.select().from(subscriptions).where(eq(subscriptions.id, sub!.id));
    expect(done!.status).toBe('expired');
    expect((await balance(u.userId)).cash).toBe(1000);
    expect((await t.http.get('/wallet').set(u.auth)).body.plan.slug).toBe('free');
  });

  it('a new plan replaces the active one; the monthly job handler is registered', async () => {
    const { pro } = await seedCatalog();
    const u = await t.createUser();
    await t.http.post('/wallet/checkout').set(u.auth).send({ planId: pro.id, provider: 'test' });
    await t.http.post('/wallet/checkout').set(u.auth).send({ planId: pro.id, provider: 'test' });
    const subs = await t.db.select().from(subscriptions).where(eq(subscriptions.userId, u.userId));
    expect(subs.filter((s) => s.status === 'active')).toHaveLength(1);
    await t.db.update(jobs).set({ runAfter: new Date(Date.now() - 1000) });
    await t.get(JobQueue).runOnce();
  });
});

describe('promo codes', () => {
  it('redeems once per user and respects limits', async () => {
    await t.db.insert(promoCodes).values([
      { code: 'HELLO', bonusCredits: 40, maxUses: 1 },
      { code: 'OLD', bonusCredits: 10, expiresAt: new Date(Date.now() - 1000) },
    ]);
    const a = await t.createUser();
    const b = await t.createUser();
    const ok = await t.http.post('/wallet/promo').set(a.auth).send({ code: ' hello ' });
    expect(ok.status).toBe(200);
    expect(ok.body.bonus).toBe(40);
    expect(ok.body.balance.bonus).toBe(40);
    expect((await t.http.post('/wallet/promo').set(a.auth).send({ code: 'HELLO' })).body.code).toBe('PROMO_EXHAUSTED');
    expect((await t.http.post('/wallet/promo').set(b.auth).send({ code: 'HELLO' })).body.code).toBe('PROMO_EXHAUSTED');
    expect((await t.http.post('/wallet/promo').set(b.auth).send({ code: 'OLD' })).body.code).toBe('PROMO_EXPIRED');
    expect((await t.http.post('/wallet/promo').set(b.auth).send({ code: 'NOPE' })).status).toBe(404);
    await t.db.update(promoCodes).set({ maxUses: 5 }).where(eq(promoCodes.code, 'HELLO'));
    expect((await t.http.post('/wallet/promo').set(a.auth).send({ code: 'HELLO' })).body.code).toBe('PROMO_USED');
    expect((await balance(a.userId)).bonus).toBe(40);
  });
});

describe('transactions', () => {
  it('filters in/out, shows holds and titles spends', async () => {
    const u = await t.createUser();
    const w = t.get(WalletService);
    await w.grant(u.userId, 200, 'cash', 'topup', 'k1');
    const h = await w.reserve(u.userId, 50, 'marketplace', 'prompt:abc');
    await w.settle(h.holdId);
    await w.reserve(u.userId, 10, 'service', 'assistant:zzz');
    const all = await t.http.get('/wallet/transactions').set(u.auth);
    expect(all.body.items.map((i: { kind: string; held: boolean }) => `${i.kind}${i.held ? '*' : ''}`).sort()).toEqual(['assistant*', 'prompt', 'topup']);
    const out = await t.http.get('/wallet/transactions?type=out').set(u.auth);
    expect(out.body.items.every((i: { amount: number }) => i.amount < 0)).toBe(true);
    const inn = await t.http.get('/wallet/transactions?type=in&limit=1').set(u.auth);
    expect(inn.body.items).toHaveLength(1);
    expect((await t.http.get('/wallet/transactions')).status).toBe(401);
  });
});

describe('click webhook', () => {
  async function setup() {
    const { pkg } = await seedCatalog();
    const u = await t.createUser();
    const r = await t.http.post('/wallet/checkout').set(u.auth).send({ packageId: pkg.id, provider: 'click' });
    expect(r.body.payUrl).toContain('my.click.uz');
    return { u, id: r.body.payment.id as string };
  }
  const form = (id: string, action: '0' | '1', extra: Record<string, string> = {}) => {
    const f: Record<string, string> = { click_trans_id: '9001', service_id: '111', merchant_trans_id: id, amount: '15000', action, sign_time: '2026-11-28 10:00:00', ...extra };
    f.sign_string = clickSign('click-secret', f);
    return f;
  };

  it('prepare + complete pays once and is replay-safe', async () => {
    const { u, id } = await setup();
    const p = await t.http.post('/payments/click/webhook').type('form').send(form(id, '0'));
    expect(p.body).toMatchObject({ error: 0, merchant_prepare_id: id });
    const c = form(id, '1', { merchant_prepare_id: id });
    c.sign_string = clickSign('click-secret', c);
    for (let i = 0; i < 2; i++) expect((await t.http.post('/payments/click/webhook').type('form').send(c)).body.error).toBe(0);
    expect(await balance(u.userId)).toMatchObject({ cash: 100, bonus: 20 });
    expect((await t.http.post('/payments/click/webhook').type('form').send(form(id, '0'))).body.error).toBe(-4);
  });

  it('rejects bad signature, wrong amount and unknown order', async () => {
    const { id } = await setup();
    const bad = { ...form(id, '0'), sign_string: createHash('md5').update('x').digest('hex') };
    expect((await t.http.post('/payments/click/webhook').type('form').send(bad)).body.error).toBe(-1);
    expect((await t.http.post('/payments/click/webhook').type('form').send(form(id, '0', { amount: '1' }))).body.error).toBe(-2);
    expect((await t.http.post('/payments/click/webhook').type('form').send(form('11111111-1111-4111-8111-111111111111', '0'))).body.error).toBe(-5);
  });
});

describe('payme webhook', () => {
  const auth = { Authorization: `Basic ${Buffer.from('Paycom:payme-key').toString('base64')}` };
  const rpc = (method: string, params: Record<string, unknown>) => t.http.post('/payments/payme/webhook').set(auth).send({ id: 1, method, params });

  it('create → perform grants credits once; cancel after perform is refused', async () => {
    const { pkg } = await seedCatalog();
    const u = await t.createUser();
    const r = await t.http.post('/wallet/checkout').set(u.auth).send({ packageId: pkg.id, provider: 'payme' });
    expect(r.body.payUrl).toContain('checkout.paycom.uz');
    const orderId = r.body.payment.id as string;
    const account = { order_id: orderId };
    expect((await rpc('CheckPerformTransaction', { amount: 1500000, account })).body.result.allow).toBe(true);
    expect((await rpc('CheckPerformTransaction', { amount: 100, account })).body.error.code).toBe(-31001);
    expect((await rpc('CreateTransaction', { id: 'tx1', time: Date.now(), amount: 1500000, account })).body.result.state).toBe(1);
    expect((await rpc('CreateTransaction', { id: 'tx2', time: Date.now(), amount: 1500000, account })).body.error.code).toBe(-31008);
    for (let i = 0; i < 2; i++) expect((await rpc('PerformTransaction', { id: 'tx1' })).body.result.state).toBe(2);
    expect(await balance(u.userId)).toMatchObject({ cash: 100, bonus: 20 });
    expect((await rpc('CancelTransaction', { id: 'tx1', reason: 5 })).body.error.code).toBe(-31007);
    expect((await rpc('CheckTransaction', { id: 'tx1' })).body.result.state).toBe(2);
  });

  it('cancel before perform fails the payment; bad auth is refused', async () => {
    const { pkg } = await seedCatalog();
    const u = await t.createUser();
    const r = await t.http.post('/wallet/checkout').set(u.auth).send({ packageId: pkg.id, provider: 'payme' });
    const account = { order_id: r.body.payment.id };
    await rpc('CreateTransaction', { id: 'tx9', time: Date.now(), amount: 1500000, account });
    expect((await rpc('CancelTransaction', { id: 'tx9', reason: 3 })).body.result.state).toBe(-1);
    expect((await rpc('PerformTransaction', { id: 'tx9' })).body.error.code).toBe(-31008);
    expect((await balance(u.userId)).cash).toBe(0);
    const denied = await t.http.post('/payments/payme/webhook').send({ id: 1, method: 'CheckTransaction', params: { id: 'tx9' } });
    expect(denied.body.error.code).toBe(-32504);
    expect((await t.http.post('/payments/nope/webhook').send({})).status).toBe(404);
  });
});

describe('telegram bot + stars', () => {
  function fakeBot() {
    const calls: { method: string; params: Record<string, unknown> }[] = [];
    t.get(BotApi).useTransport(async (method, params) => {
      calls.push({ method, params });
      if (method === 'createInvoiceLink') return 'https://t.me/$invoice';
      if (method === 'getMe') return { username: 'PromtisBot' };
      return true;
    });
    return calls;
  }

  it('stars checkout → pre_checkout → successful_payment grants once', async () => {
    const calls = fakeBot();
    const { pkg } = await seedCatalog();
    const u = await t.createUser();
    const r = await t.http.post('/wallet/checkout').set(u.auth).send({ packageId: pkg.id, provider: 'stars' });
    expect(r.body.invoiceLink).toBe('https://t.me/$invoice');
    const inv = calls.find((c) => c.method === 'createInvoiceLink')!;
    expect(inv.params).toMatchObject({ currency: 'XTR', payload: r.body.payment.id, prices: [{ amount: 150 }] });

    const tg = t.get(TelegramService);
    const id = r.body.payment.id as string;
    await tg.handleUpdate({ update_id: 1, pre_checkout_query: { id: 'q1', from: { id: 5 }, currency: 'XTR', total_amount: 150, invoice_payload: id } });
    await tg.handleUpdate({ update_id: 2, pre_checkout_query: { id: 'q2', from: { id: 5 }, currency: 'XTR', total_amount: 1, invoice_payload: id } });
    const answers = calls.filter((c) => c.method === 'answerPreCheckoutQuery').map((c) => c.params.ok);
    expect(answers).toEqual([true, false]);

    const sp = { currency: 'XTR', total_amount: 150, invoice_payload: id, telegram_payment_charge_id: 'chg1' };
    for (let i = 0; i < 2; i++) await tg.handleUpdate({ update_id: 3 + i, message: { message_id: 1, chat: { id: 5 }, from: { id: 5 }, successful_payment: sp } });
    expect(await balance(u.userId)).toMatchObject({ cash: 100, bonus: 20 });
  });

  it('a successful_payment with a wrong amount is not applied', async () => {
    fakeBot();
    const { pkg } = await seedCatalog();
    const u = await t.createUser();
    const r = await t.http.post('/wallet/checkout').set(u.auth).send({ packageId: pkg.id, provider: 'stars' });
    await t.get(TelegramService).handleUpdate({
      update_id: 1,
      message: { message_id: 1, chat: { id: 5 }, successful_payment: { currency: 'XTR', total_amount: 5, invoice_payload: r.body.payment.id, telegram_payment_charge_id: 'c2' } },
    });
    expect((await balance(u.userId)).cash).toBe(0);
  });

  it('/start replies with a web_app button and registers referred users once', async () => {
    const calls = fakeBot();
    const cfgApp = await createTestApp({ webAppUrl: 'https://app.example.com', payments: click });
    try {
      cfgApp.get(BotApi).useTransport(async (method, params) => {
        calls.push({ method, params });
        return true;
      });
      const inviter = await cfgApp.createUser();
      const [row] = await cfgApp.db.select({ code: users.referralCode }).from(users).where(eq(users.id, inviter.userId));
      const tg = cfgApp.get(TelegramService);
      const upd = { update_id: 1, message: { message_id: 1, chat: { id: 777 }, from: { id: 777, first_name: 'Vali', language_code: 'ru' }, text: `/start ref_${row!.code}` } };
      await tg.handleUpdate(upd);
      await tg.handleUpdate({ ...upd, update_id: 2 });
      const sent = calls.filter((c) => c.method === 'sendMessage');
      expect(sent).toHaveLength(2);
      expect(JSON.stringify(sent[0]!.params.reply_markup)).toContain('"web_app":{"url":"https://app.example.com"}');
      const ids = await cfgApp.db.select().from(authIdentities).where(eq(authIdentities.providerUserId, '777'));
      expect(ids).toHaveLength(1);
      const [vali] = await cfgApp.db.select().from(users).where(eq(users.id, ids[0]!.userId));
      expect(vali!.referredBy).toBe(inviter.userId);
    } finally {
      await cfgApp.close();
    }
  });

  it('notify() is copied to Telegram for users with a telegram identity', async () => {
    const calls = fakeBot();
    const u = await t.createUser();
    await t.db.insert(authIdentities).values({ userId: u.userId, provider: 'telegram', providerUserId: '4242' });
    const { NotificationsService } = await import('../src/notifications/notifications.service');
    await t.get(NotificationsService).notify(u.userId, { type: 'system', title: 'Salom', body: 'Test' });
    await t.get(JobQueue).runOnce();
    const sent = calls.filter((c) => c.method === 'sendMessage');
    expect(sent).toHaveLength(1);
    expect(sent[0]!.params).toMatchObject({ chat_id: '4242', text: 'Salom\n\nTest' });
  });
});
