import { Inject, Injectable } from '@nestjs/common';
import { and, desc, eq, inArray, like, lt, sql } from 'drizzle-orm';
import { resolveLocale, t, type Locale } from '@promtis/core';
import { AppError } from '../common/errors';
import { CONFIG, type Config } from '../config';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { creditHolds, ledgerEntries, payments, plans, promoCodes, promoRedemptions, subscriptions, users, videoProjects } from '../db/schema';
import { isUuid } from '../payments/payments.service';
import { currentPlan, type CurrentPlan } from '../payments/subscriptions';
import { TelegramService } from '../telegram/telegram.service';
import { REFERRAL_BONUS_CREDITS } from './wallet.constants';
import { WalletService, type Balance } from './wallet.service';

export type TxKind = 'video' | 'prompt' | 'topup' | 'bonus' | 'refund' | 'assistant' | 'spend' | 'subscription' | 'referral';
export interface TransactionDTO {
  id: string;
  /** signed credits: + in, - out */
  amount: number;
  pot: 'cash' | 'bonus' | null;
  kind: TxKind;
  title: string;
  /** `held` = reserved but not yet charged */
  held: boolean;
  createdAt: string;
}

export interface TransactionsQuery {
  type: 'all' | 'in' | 'out';
  limit: number;
  /** only entries older than this */
  before?: Date;
}

@Injectable()
export class WalletQueries {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(CONFIG) private readonly config: Config,
    @Inject(WalletService) private readonly wallet: WalletService,
    @Inject(TelegramService) private readonly telegram: TelegramService,
  ) {}

  async summary(userId: string): Promise<{ balance: Balance; plan: CurrentPlan }> {
    return { balance: await this.wallet.getBalance(userId), plan: await currentPlan(this.db, userId) };
  }

  private async localeOf(userId: string): Promise<Locale> {
    const [u] = await this.db.select({ locale: users.locale }).from(users).where(eq(users.id, userId));
    return resolveLocale(u?.locale);
  }

  /** Ledger entries (+ active holds on the first page) newest first, titled in the user's locale. */
  async transactions(userId: string, q: TransactionsQuery): Promise<{ items: TransactionDTO[]; nextCursor: string | null }> {
    const locale = await this.localeOf(userId);
    const conds = [eq(ledgerEntries.userId, userId)];
    if (q.type === 'in') conds.push(sql`${ledgerEntries.amount} > 0`);
    if (q.type === 'out') conds.push(sql`${ledgerEntries.amount} < 0`);
    if (q.before) conds.push(lt(ledgerEntries.createdAt, q.before));
    const rows = await this.db
      .select()
      .from(ledgerEntries)
      .where(and(...conds))
      .orderBy(desc(ledgerEntries.createdAt), desc(ledgerEntries.id))
      .limit(q.limit + 1);
    const page = rows.slice(0, q.limit);

    const items: TransactionDTO[] = [];
    if (q.type !== 'in' && !q.before) {
      const holds = await this.db.select().from(creditHolds).where(and(eq(creditHolds.userId, userId), eq(creditHolds.status, 'held')));
      const videos = await this.videoTitles(holds.map((h) => h.refId));
      for (const h of holds) {
        const meta = this.spendMeta(locale, h.refId, videos, true);
        items.push({ id: `hold:${h.id}`, amount: -(h.cash + h.bonus), pot: null, kind: meta.kind, title: meta.title, held: true, createdAt: h.createdAt.toISOString() });
      }
    }
    const videoNames = await this.videoTitles(page.filter((r) => r.reason.startsWith('spend:')).map((r) => r.refId));
    const planNames = await this.planNamesBySub(page.filter((r) => r.reason === 'subscription').map((r) => r.refId));
    for (const r of page) {
      const meta = this.describe(locale, r.reason, r.refId, r.idempotencyKey, videoNames, planNames);
      items.push({ id: r.id, amount: r.amount, pot: r.pot, kind: meta.kind, title: meta.title, held: false, createdAt: r.createdAt.toISOString() });
    }
    return { items, nextCursor: rows.length > q.limit ? page[page.length - 1]!.createdAt.toISOString() : null };
  }

  private describe(
    locale: Locale,
    reason: string,
    refId: string | null,
    key: string,
    videos: Map<string, string | null>,
    planNames: Map<string, string>,
  ): { kind: TxKind; title: string } {
    if (reason === 'welcome') return { kind: 'bonus', title: t(locale, 'wallet.tx.welcome') };
    if (reason === 'topup') return { kind: 'topup', title: t(locale, 'wallet.tx.topup') };
    if (reason === 'bonus') return { kind: 'bonus', title: key.endsWith(':bonus') ? t(locale, 'wallet.tx.packageBonus') : t(locale, 'wallet.tx.bonus') };
    if (reason === 'subscription') return { kind: 'subscription', title: t(locale, 'wallet.tx.subscription', { name: (refId && planNames.get(refId)) || '' }) };
    if (reason === 'referral') return { kind: 'referral', title: t(locale, 'wallet.tx.referral') };
    if (reason === 'promo') return { kind: 'bonus', title: t(locale, 'wallet.tx.promo', { code: refId?.replace(/^promo:/, '') ?? '' }) };
    if (reason === 'refund') return { kind: 'refund', title: t(locale, 'wallet.tx.refund') };
    if (reason === 'admin') return { kind: 'bonus', title: t(locale, 'wallet.tx.admin') };
    if (reason.startsWith('spend:')) return this.spendMeta(locale, refId, videos, false);
    return { kind: 'bonus', title: t(locale, 'wallet.tx.bonus') };
  }

  private spendMeta(locale: Locale, refId: string | null, videos: Map<string, string | null>, pending: boolean): { kind: TxKind; title: string } {
    if (refId?.startsWith('prompt:')) return { kind: 'prompt', title: t(locale, 'wallet.tx.prompt') };
    if (refId?.startsWith('assistant:')) return { kind: 'assistant', title: t(locale, 'wallet.tx.assistant') };
    if (refId && videos.has(refId)) {
      const name = videos.get(refId);
      if (name) return { kind: 'video', title: t(locale, 'wallet.tx.video', { name }) };
      return { kind: 'video', title: t(locale, pending ? 'wallet.tx.videoPending' : 'wallet.tx.videoUntitled') };
    }
    return { kind: 'spend', title: t(locale, 'wallet.tx.spend') };
  }

  private async videoTitles(refs: (string | null)[]): Promise<Map<string, string | null>> {
    const ids = [...new Set(refs.filter((r): r is string => !!r && isUuid(r)))];
    if (!ids.length) return new Map();
    const rows = await this.db.select({ id: videoProjects.id, title: videoProjects.title }).from(videoProjects).where(inArray(videoProjects.id, ids));
    return new Map(rows.map((r) => [r.id, r.title]));
  }

  private async planNamesBySub(refs: (string | null)[]): Promise<Map<string, string>> {
    const ids = [...new Set(refs.map((r) => r?.replace(/^sub:/, '')).filter((r): r is string => !!r && isUuid(r)))];
    if (!ids.length) return new Map();
    const rows = await this.db
      .select({ id: subscriptions.id, name: plans.name })
      .from(subscriptions)
      .innerJoin(plans, eq(plans.id, subscriptions.planId))
      .where(inArray(subscriptions.id, ids));
    return new Map(rows.map((r) => [`sub:${r.id}`, r.name]));
  }

  // ---------- promo ----------

  /** Redeems a promo code once per user: bonus credits, idempotent `promo:<code>:<user>`. */
  async redeemPromo(userId: string, rawCode: string): Promise<{ bonus: number; balance: Balance }> {
    const code = rawCode.trim().toUpperCase();
    const bonus = await this.db.transaction(async (tx) => {
      const [promo] = await tx.select().from(promoCodes).where(eq(promoCodes.code, code)).for('update');
      if (!promo || !promo.active) throw AppError.notFound('PROMO_INVALID', 'Promo code not found');
      if (promo.expiresAt && promo.expiresAt.getTime() < Date.now()) throw AppError.conflict('PROMO_EXPIRED', 'Promo code expired');
      if (promo.maxUses !== null && promo.usedCount >= promo.maxUses) throw AppError.conflict('PROMO_EXHAUSTED', 'Promo code limit reached');
      const ins = await tx
        .insert(promoRedemptions)
        .values({ userId, promoCodeId: promo.id })
        .onConflictDoNothing({ target: [promoRedemptions.userId, promoRedemptions.promoCodeId] })
        .returning({ id: promoRedemptions.id });
      if (ins.length === 0) throw AppError.conflict('PROMO_USED', 'Promo code already used');
      await tx.update(promoCodes).set({ usedCount: sql`${promoCodes.usedCount} + 1` }).where(eq(promoCodes.id, promo.id));
      await this.wallet.grant(userId, promo.bonusCredits, 'bonus', 'promo', `promo:${promo.code}:${userId}`, { refId: `promo:${promo.code}`, tx });
      return promo.bonusCredits;
    });
    return { bonus, balance: await this.wallet.getBalance(userId) };
  }

  // ---------- referral ----------

  async referral(userId: string) {
    const [me] = await this.db.select({ code: users.referralCode }).from(users).where(eq(users.id, userId));
    if (!me) throw AppError.notFound('USER_NOT_FOUND', 'User not found');
    const referees = await this.db
      .select({
        id: users.id,
        name: users.displayName,
        joinedAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.referredBy, userId))
      .orderBy(desc(users.createdAt))
      .limit(200);
    const paidIds = new Set(
      referees.length
        ? (await this.db.selectDistinct({ id: payments.userId }).from(payments).where(and(inArray(payments.userId, referees.map((r) => r.id)), eq(payments.status, 'paid')))).map((r) => r.id)
        : [],
    );
    const earnedRows = referees.length
      ? await this.db
          .select({ key: ledgerEntries.idempotencyKey, amount: ledgerEntries.amount })
          .from(ledgerEntries)
          .where(and(eq(ledgerEntries.userId, userId), eq(ledgerEntries.reason, 'referral'), like(ledgerEntries.idempotencyKey, 'ref:%:referrer')))
      : [];
    const earnedBy = new Map(earnedRows.map((r) => [r.key.split(':')[1]!, r.amount]));
    const bot = await this.telegram.botUsername();
    const web = this.config.webAppUrl ?? this.config.webOrigin;
    const link = bot ? `https://t.me/${bot}?start=ref_${me.code}` : `${web.replace(/\/+$/, '')}/?ref=${me.code}`;
    const friends = referees.map((r) => ({ id: r.id, name: r.name, active: paidIds.has(r.id), bonus: earnedBy.get(r.id) ?? 0, joinedAt: r.joinedAt.toISOString() }));
    return {
      code: me.code,
      link,
      bonusPerFriend: REFERRAL_BONUS_CREDITS,
      stats: { invited: friends.length, active: friends.filter((f) => f.active).length, earned: friends.reduce((s, f) => s + f.bonus, 0) },
      friends,
    };
  }
}
