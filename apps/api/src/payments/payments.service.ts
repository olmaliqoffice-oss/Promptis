import { Inject, Injectable, Logger } from '@nestjs/common';
import { and, asc, eq, ne } from 'drizzle-orm';
import { resolveLocale, t } from '@promtis/core';
import { AppError } from '../common/errors';
import { CONFIG, isProduction, type Config } from '../config';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { creditPackages, jobs, payments, plans, subscriptions, users } from '../db/schema';
import { PAYMENT_PROVIDERS } from '../db/schema/enums';
import { JobQueue } from '../jobs/jobs.service';
import { NotificationsService } from '../notifications/notifications.service';
import { TelegramService } from '../telegram/telegram.service';
import { CREDITS_PER_VIDEO, REFERRAL_BONUS_CREDITS } from '../wallet/wallet.constants';
import { WalletService, type Tx } from '../wallet/wallet.service';
import { clickPayUrl } from './click';
import { paymePayUrl } from './payme';
import { MONTHS, addMonths, currentPlan, planPrice, yearlyPerMonth, type Billing } from './subscriptions';

export type Provider = (typeof PAYMENT_PROVIDERS)[number];
export type Payment = typeof payments.$inferSelect;

export const SUB_GRANT_JOB = 'sub_monthly_grant';
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(v: unknown): v is string {
  return typeof v === 'string' && UUID_RE.test(v);
}

export interface PaymentDTO {
  id: string;
  provider: Provider;
  status: Payment['status'];
  amount: number;
  currency: string;
  credits: number;
  bonusCredits: number;
  packageId: string | null;
  planId: string | null;
  createdAt: string;
  paidAt: string | null;
}

export function toPaymentDTO(p: Payment): PaymentDTO {
  return {
    id: p.id,
    provider: p.provider,
    status: p.status,
    amount: p.amount,
    currency: p.currency,
    credits: p.credits,
    bonusCredits: p.bonusCredits,
    packageId: p.packageId,
    planId: p.planId,
    createdAt: p.createdAt.toISOString(),
    paidAt: p.paidAt ? p.paidAt.toISOString() : null,
  };
}

export interface CheckoutInput {
  packageId?: string;
  planId?: string;
  billing?: Billing;
  provider: Provider;
}

export interface CheckoutResult {
  payment: PaymentDTO;
  /** stars: open with Telegram.WebApp.openInvoice(invoiceLink) */
  invoiceLink?: string;
  /** click/payme: redirect the browser here */
  payUrl?: string;
}

export interface PaidResult {
  payment: Payment;
  /** false when the payment was already paid (replay) */
  newlyPaid: boolean;
  /** user id of the referrer who got the referral bonus in this call */
  referrerId?: string;
  plan?: { name: string; monthlyCredits: number };
}

export interface MarkPaidOptions {
  /** provider transaction id (unique across payments) */
  externalId?: string;
  /** amount/currency reported by the provider; mismatch → PAYMENT_AMOUNT_MISMATCH */
  expect?: { amount: number; currency: string };
  metaPatch?: Record<string, unknown>;
}

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger('Payments');

  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(CONFIG) private readonly config: Config,
    @Inject(WalletService) private readonly wallet: WalletService,
    @Inject(JobQueue) private readonly jobs: JobQueue,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
    @Inject(TelegramService) private readonly telegram: TelegramService,
  ) {}

  // ---------- catalog ----------

  providerEnabled(provider: Provider): boolean {
    const p = this.config.payments;
    switch (provider) {
      case 'test':
        return !isProduction(this.config);
      case 'stars':
        return this.telegram.enabled;
      case 'click':
        return !!(p.clickServiceId && p.clickMerchantId && p.clickSecretKey);
      case 'payme':
        return !!(p.paymeMerchantId && p.paymeSecretKey);
    }
  }

  providers(): { id: Provider; enabled: boolean }[] {
    return (['stars', 'click', 'payme', 'test'] as const).map((id) => ({ id, enabled: this.providerEnabled(id) }));
  }

  async listPackages() {
    const rows = await this.db.select().from(creditPackages).where(eq(creditPackages.active, true)).orderBy(asc(creditPackages.sort));
    return {
      items: rows.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        credits: p.credits,
        bonusCredits: p.bonusCredits,
        priceUzs: p.priceUzs,
        priceStars: p.priceStars,
        badge: p.badge,
        approxVideos: Math.floor((p.credits + p.bonusCredits) / CREDITS_PER_VIDEO),
      })),
      providers: this.providers(),
    };
  }

  async listPlans(userId?: string) {
    const rows = await this.db.select().from(plans).where(eq(plans.active, true)).orderBy(asc(plans.sort));
    const current = userId ? await currentPlan(this.db, userId) : null;
    return {
      items: rows.map((p) => ({
        id: p.id,
        slug: p.slug,
        name: p.name,
        tagline: p.tagline,
        monthlyCredits: p.monthlyCredits,
        perks: p.perks,
        popular: p.popular,
        dailyAiMessages: p.dailyAiMessages,
        brandProfiles: p.brandProfiles,
        seats: p.seats,
        watermark: p.watermark,
        free: p.priceUzs === 0 && p.priceStars === 0,
        monthly: { priceUzs: p.priceUzs, priceStars: p.priceStars },
        yearly: {
          perMonthUzs: yearlyPerMonth(p.priceUzs, 'uzs'),
          perMonthStars: yearlyPerMonth(p.priceStars, 'stars'),
          totalUzs: planPrice(p, 'yearly', 'uzs'),
          totalStars: planPrice(p, 'yearly', 'stars'),
        },
      })),
      current,
      providers: this.providers(),
    };
  }

  // ---------- checkout ----------

  async checkout(userId: string, input: CheckoutInput): Promise<CheckoutResult> {
    if (!!input.packageId === !!input.planId) throw AppError.badRequest('CHECKOUT_TARGET', 'Give exactly one of packageId or planId');
    if (!this.providerEnabled(input.provider)) {
      throw new AppError(503, 'PROVIDER_DISABLED', `Payment provider ${input.provider} is not configured`);
    }
    const unit = input.provider === 'stars' ? 'stars' : 'uzs';
    const currency = unit === 'stars' ? 'XTR' : 'UZS';
    const billing: Billing = input.billing ?? 'monthly';

    let values: typeof payments.$inferInsert;
    let invoice: { title: string; description: string };
    const tr = { locale: 'uz-Latn' as const };
    if (input.packageId) {
      const pkg = await this.findBy(creditPackages, input.packageId);
      if (!pkg || !pkg.active) throw AppError.notFound('PACKAGE_NOT_FOUND', 'Package not found');
      const amount = unit === 'stars' ? pkg.priceStars : pkg.priceUzs;
      values = { userId, provider: input.provider, packageId: pkg.id, amount, currency, credits: pkg.credits, bonusCredits: pkg.bonusCredits };
      const total = pkg.credits + pkg.bonusCredits;
      invoice = {
        title: t(tr.locale, 'wallet.bot.invoicePackage', { n: total }),
        description: t(tr.locale, 'wallet.bot.invoicePackageDesc', { n: total }),
      };
    } else {
      const plan = await this.findBy(plans, input.planId!);
      if (!plan || !plan.active) throw AppError.notFound('PLAN_NOT_FOUND', 'Plan not found');
      if (plan.priceUzs === 0 && plan.priceStars === 0) throw AppError.badRequest('PLAN_FREE', 'The free plan needs no payment');
      const months = MONTHS[billing];
      values = {
        userId,
        provider: input.provider,
        planId: plan.id,
        amount: planPrice(plan, billing, unit),
        currency,
        credits: 0,
        bonusCredits: 0,
        meta: { billing, months },
      };
      invoice = {
        title: t(tr.locale, 'wallet.bot.invoicePlan', { name: plan.name }),
        description: t(tr.locale, 'wallet.bot.invoicePlanDesc', { name: plan.name, months, n: plan.monthlyCredits }),
      };
    }
    if (values.amount <= 0) throw new AppError(503, 'PROVIDER_DISABLED', 'No price for this provider');

    const [payment] = await this.db.insert(payments).values(values).returning();
    const p = payment!;

    switch (input.provider) {
      case 'test': {
        const paid = await this.markPaid(p.id, { externalId: `test:${p.id}` });
        return { payment: toPaymentDTO(paid.payment) };
      }
      case 'stars': {
        try {
          const invoiceLink = await this.telegram.createInvoiceLink({ ...invoice, payload: p.id, stars: p.amount });
          return { payment: toPaymentDTO(p), invoiceLink };
        } catch (e) {
          await this.markFailed(p.id, { reason: 'invoice_failed' });
          this.logger.warn(`createInvoiceLink failed: ${e instanceof Error ? e.message : String(e)}`);
          throw new AppError(502, 'PROVIDER_ERROR', 'Could not create the invoice');
        }
      }
      case 'click':
        return { payment: toPaymentDTO(p), payUrl: clickPayUrl(this.config, p, this.returnUrl(p.id)) };
      case 'payme':
        return { payment: toPaymentDTO(p), payUrl: paymePayUrl(this.config, p, this.returnUrl(p.id)) };
    }
  }

  async getPayment(userId: string, id: string): Promise<PaymentDTO> {
    if (!isUuid(id)) throw AppError.notFound('PAYMENT_NOT_FOUND', 'Payment not found');
    const [p] = await this.db.select().from(payments).where(and(eq(payments.id, id), eq(payments.userId, userId)));
    if (!p) throw AppError.notFound('PAYMENT_NOT_FOUND', 'Payment not found');
    return toPaymentDTO(p);
  }

  private returnUrl(paymentId: string): string {
    const base = this.config.webAppUrl ?? this.config.webOrigin;
    return `${base.replace(/\/+$/, '')}/wallet/credits?payment=${paymentId}`;
  }

  private async findBy<T extends typeof creditPackages | typeof plans>(table: T, idOrSlug: string) {
    const col = isUuid(idOrSlug) ? table.id : table.slug;
    const [row] = await this.db.select().from(table as typeof creditPackages).where(eq(col, idOrSlug));
    return row as (T extends typeof plans ? typeof plans.$inferSelect : typeof creditPackages.$inferSelect) | undefined;
  }

  // ---------- settlement ----------

  /** Marks a payment paid and grants everything it buys — idempotent by payment id. */
  async markPaid(paymentId: string, opts: MarkPaidOptions = {}): Promise<PaidResult> {
    const result = await this.db.transaction((tx) => this.markPaidIn(tx, paymentId, opts));
    await this.afterPaid(result);
    return result;
  }

  /**
   * Inside the caller's transaction: lock the payment row, flip pending → paid, grant cash credits
   * (`payment:<id>`), package bonus (`payment:<id>:bonus`), the plan's subscription + first month
   * (`sub:<subId>:0`) and the referral bonus for both sides (`ref:<refereeId>:referee|referrer`).
   * Replays of a paid payment change nothing. Call `afterPaid(result)` after commit for notifications.
   */
  async markPaidIn(tx: Tx, paymentId: string, opts: MarkPaidOptions = {}): Promise<PaidResult> {
    if (!isUuid(paymentId)) throw AppError.notFound('PAYMENT_NOT_FOUND', 'Payment not found');
    const [p] = await tx.select().from(payments).where(eq(payments.id, paymentId)).for('update');
    if (!p) throw AppError.notFound('PAYMENT_NOT_FOUND', 'Payment not found');
    if (p.status === 'paid') return { payment: p, newlyPaid: false };
    if (p.status !== 'pending') throw AppError.conflict('PAYMENT_NOT_PENDING', `Payment is ${p.status}`);
    if (opts.expect && (opts.expect.amount !== p.amount || opts.expect.currency !== p.currency)) {
      throw AppError.conflict('PAYMENT_AMOUNT_MISMATCH', 'Paid amount does not match the payment');
    }

    const now = new Date();
    const [paid] = await tx
      .update(payments)
      .set({ status: 'paid', paidAt: now, externalId: opts.externalId ?? p.externalId, meta: { ...p.meta, ...opts.metaPatch } })
      .where(and(eq(payments.id, p.id), eq(payments.status, 'pending')))
      .returning();
    const ref = `payment:${p.id}`;
    if (p.credits > 0) await this.wallet.grant(p.userId, p.credits, 'cash', 'topup', ref, { refId: ref, tx });
    if (p.bonusCredits > 0) await this.wallet.grant(p.userId, p.bonusCredits, 'bonus', 'bonus', `${ref}:bonus`, { refId: ref, tx });

    let plan: PaidResult['plan'];
    if (p.planId) {
      const [pl] = await tx.select().from(plans).where(eq(plans.id, p.planId));
      if (!pl) throw AppError.notFound('PLAN_NOT_FOUND', 'Plan not found');
      const months = Number((p.meta as { months?: number }).months) || 1;
      // One active subscription per user: a new plan replaces the old one (already granted months stay).
      await tx
        .update(subscriptions)
        .set({ status: 'canceled' })
        .where(and(eq(subscriptions.userId, p.userId), eq(subscriptions.status, 'active')));
      const [sub] = await tx
        .insert(subscriptions)
        .values({ userId: p.userId, planId: pl.id, paymentId: p.id, status: 'active', periodStart: now, periodEnd: addMonths(now, months) })
        .returning({ id: subscriptions.id });
      if (pl.monthlyCredits > 0) {
        await this.wallet.grant(p.userId, pl.monthlyCredits, 'cash', 'subscription', `sub:${sub!.id}:0`, { refId: `sub:${sub!.id}`, tx });
      }
      // Next monthly grant (or expiry for a 1-month plan), enqueued atomically with the subscription.
      await tx
        .insert(jobs)
        .values({ type: SUB_GRANT_JOB, payload: { subscriptionId: sub!.id, period: 1 }, maxAttempts: 5, runAfter: addMonths(now, 1), dedupeKey: `sub:${sub!.id}:1` })
        .onConflictDoNothing({ target: jobs.dedupeKey });
      plan = { name: pl.name, monthlyCredits: pl.monthlyCredits };
    }

    let referrerId: string | undefined;
    const [u] = await tx.select({ referredBy: users.referredBy }).from(users).where(eq(users.id, p.userId));
    if (u?.referredBy && u.referredBy !== p.userId) {
      const a = await this.wallet.grant(p.userId, REFERRAL_BONUS_CREDITS, 'bonus', 'referral', `ref:${p.userId}:referee`, { refId: `user:${u.referredBy}`, tx });
      const b = await this.wallet.grant(u.referredBy, REFERRAL_BONUS_CREDITS, 'bonus', 'referral', `ref:${p.userId}:referrer`, { refId: `user:${p.userId}`, tx });
      if (a || b) referrerId = u.referredBy;
    }
    return { payment: paid!, newlyPaid: true, referrerId, plan };
  }

  /** Best-effort notifications after a commit. */
  async afterPaid(result: PaidResult): Promise<void> {
    if (!result.newlyPaid) return;
    const p = result.payment;
    try {
      const locale = await this.localeOf(p.userId);
      if (result.plan) {
        await this.notifications.notify(p.userId, {
          type: 'bonus',
          title: t(locale, 'wallet.notify.plan', { name: result.plan.name }),
          body: t(locale, 'wallet.notify.planBody', { n: result.plan.monthlyCredits }),
          link: '/wallet',
        });
      } else {
        await this.notifications.notify(p.userId, {
          type: 'bonus',
          title: t(locale, 'wallet.notify.paid', { n: p.credits + p.bonusCredits }),
          body: t(locale, 'wallet.notify.paidBody'),
          link: '/wallet',
        });
      }
      if (result.referrerId) {
        const rl = await this.localeOf(result.referrerId);
        await this.notifications.notify(result.referrerId, {
          type: 'referral',
          title: t(rl, 'wallet.notify.referral', { n: REFERRAL_BONUS_CREDITS }),
          body: t(rl, 'wallet.notify.referralBody'),
          link: '/profile/invite',
        });
      }
    } catch (e) {
      this.logger.warn(`Payment notifications failed: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  /** pending → failed (no-op for any other status). */
  async markFailed(paymentId: string, metaPatch: Record<string, unknown> = {}, tx?: Tx): Promise<void> {
    const ex = tx ?? this.db;
    const [p] = await ex.select().from(payments).where(eq(payments.id, paymentId));
    if (!p || p.status !== 'pending') return;
    await ex
      .update(payments)
      .set({ status: 'failed', meta: { ...p.meta, ...metaPatch } })
      .where(and(eq(payments.id, paymentId), eq(payments.status, 'pending')));
  }

  /** Validates a Stars pre-checkout: payment exists, is a pending stars payment for this exact amount. */
  async starsPaymentIsPayable(payload: string, currency: string, total: number): Promise<boolean> {
    if (!isUuid(payload)) return false;
    const [p] = await this.db.select().from(payments).where(eq(payments.id, payload));
    return !!p && p.provider === 'stars' && p.status === 'pending' && p.currency === currency && p.amount === total;
  }

  // ---------- subscriptions ----------

  /** Job: grant month `period` of a subscription (idempotent `sub:<id>:<period>`), schedule the next or expire. */
  async grantSubscriptionPeriod(subscriptionId: string, period: number, now = new Date()): Promise<void> {
    const [sub] = await this.db.select().from(subscriptions).where(eq(subscriptions.id, subscriptionId));
    if (!sub || sub.status !== 'active') return;
    const due = addMonths(sub.periodStart, period);
    if (due.getTime() > now.getTime()) {
      await this.scheduleGrant(subscriptionId, period, due); // ran early (clock skew / manual run)
      return;
    }
    if (due.getTime() >= sub.periodEnd.getTime()) {
      await this.db
        .update(subscriptions)
        .set({ status: 'expired' })
        .where(and(eq(subscriptions.id, sub.id), eq(subscriptions.status, 'active')));
      return;
    }
    const [pl] = await this.db.select().from(plans).where(eq(plans.id, sub.planId));
    if (pl && pl.monthlyCredits > 0) {
      const created = await this.wallet.grant(sub.userId, pl.monthlyCredits, 'cash', 'subscription', `sub:${sub.id}:${period}`, { refId: `sub:${sub.id}` });
      if (created) {
        const locale = await this.localeOf(sub.userId);
        await this.notifications
          .notify(sub.userId, { type: 'bonus', title: t(locale, 'wallet.notify.monthly', { name: pl.name, n: pl.monthlyCredits }), link: '/wallet' })
          .catch(() => undefined);
      }
    }
    await this.scheduleGrant(subscriptionId, period + 1, addMonths(sub.periodStart, period + 1));
  }

  private async scheduleGrant(subscriptionId: string, period: number, runAfter: Date): Promise<void> {
    await this.jobs.enqueue(SUB_GRANT_JOB, { subscriptionId, period }, { maxAttempts: 5, runAfter, dedupeKey: `sub:${subscriptionId}:${period}` });
  }

  private async localeOf(userId: string) {
    const [u] = await this.db.select({ locale: users.locale }).from(users).where(eq(users.id, userId));
    return resolveLocale(u?.locale);
  }

  /** Used by provider adapters: the payment row locked inside `tx`. */
  async lockPayment(tx: Tx, paymentId: string): Promise<Payment | undefined> {
    if (!isUuid(paymentId)) return undefined;
    const [p] = await tx.select().from(payments).where(eq(payments.id, paymentId)).for('update');
    return p;
  }

  async lockByExternalId(tx: Tx, externalId: string): Promise<Payment | undefined> {
    const [p] = await tx.select().from(payments).where(eq(payments.externalId, externalId)).for('update');
    return p;
  }

  /** Sets externalId/meta on a still-pending payment (provider prepare/create steps). */
  async updatePending(tx: Tx, p: Payment, patch: { externalId?: string; meta?: Record<string, unknown> }): Promise<Payment> {
    const [row] = await tx
      .update(payments)
      .set({ externalId: patch.externalId ?? p.externalId, meta: { ...p.meta, ...patch.meta } })
      .where(and(eq(payments.id, p.id), ne(payments.status, 'paid')))
      .returning();
    return row ?? p;
  }

  get db_(): Db {
    return this.db;
  }
}
