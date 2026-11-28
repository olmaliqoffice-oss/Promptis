import { Inject, Injectable } from '@nestjs/common';
import { and, asc, desc, eq, lte, sql } from 'drizzle-orm';
import { AppError } from '../common/errors';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { creatorEarnings, creatorProfiles, payouts } from '../db/schema';
import { NotificationsService } from '../notifications/notifications.service';
import { PAYOUT_MIN, describePayout } from './rules';

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
type PayoutRow = typeof payouts.$inferSelect;

export interface PayoutDto {
  id: string;
  amount: number;
  method: PayoutRow['method'];
  /** masked */
  details: string | null;
  payout: { brand: string; last4: string } | null;
  status: PayoutRow['status'];
  reason: string | null;
  createdAt: string;
  reviewedAt: string | null;
}

const toDto = (p: PayoutRow): PayoutDto => ({
  id: p.id,
  amount: p.amount,
  method: p.method,
  details: p.details,
  payout: describePayout(p.method, p.details),
  status: p.status,
  reason: p.reason,
  createdAt: p.createdAt.toISOString(),
  reviewedAt: p.reviewedAt ? p.reviewedAt.toISOString() : null,
});

/**
 * Creator withdrawals (design §5.6). Money code: every change runs in one transaction that first
 * locks the creator's `creator_profiles` row, so requests, approvals and rejections for one creator
 * are serialized. Earnings move pending → available (available_at ≤ now) → withdrawn (attached to a
 * payout); a rejected payout returns its earnings to available. Admin functions are idempotent.
 */
@Injectable()
export class PayoutsService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
  ) {}

  async list(userId: string): Promise<{ items: PayoutDto[]; hasOpen: boolean }> {
    const rows = await this.db.select().from(payouts).where(eq(payouts.creatorId, userId)).orderBy(desc(payouts.createdAt)).limit(100);
    return { items: rows.map(toDto), hasOpen: rows.some((r) => r.status === 'requested') };
  }

  /** `POST /creator/payouts {amount}` — amount ≤ available, ≥ PAYOUT_MIN, one open request at a time. */
  async request(userId: string, amount: number): Promise<PayoutDto> {
    if (!Number.isSafeInteger(amount) || amount <= 0) throw AppError.badRequest('VALIDATION', 'amount must be a positive integer');
    if (amount < PAYOUT_MIN) throw AppError.badRequest('PAYOUT_MIN', `Minimum payout is ${PAYOUT_MIN}`, { min: PAYOUT_MIN });

    return this.db.transaction(async (tx) => {
      const [cp] = await tx.select().from(creatorProfiles).where(eq(creatorProfiles.userId, userId)).for('update');
      if (!cp) throw AppError.forbidden('NOT_CREATOR', 'Become a creator first');
      if (cp.status !== 'active') throw AppError.forbidden('CREATOR_BLOCKED', 'Creator account is not active');
      if (!cp.payoutMethod || !cp.payoutDetails) throw AppError.badRequest('PAYOUT_METHOD_REQUIRED', 'Add a payout method first');

      const [open] = await tx
        .select({ id: payouts.id })
        .from(payouts)
        .where(and(eq(payouts.creatorId, userId), eq(payouts.status, 'requested')));
      if (open) throw AppError.conflict('PAYOUT_OPEN', 'A payout request is already in review');

      await this.mature(tx, userId);
      const avail = await tx
        .select()
        .from(creatorEarnings)
        .where(and(eq(creatorEarnings.creatorId, userId), eq(creatorEarnings.status, 'available')))
        .orderBy(asc(creatorEarnings.availableAt), asc(creatorEarnings.id))
        .for('update');
      const available = avail.reduce((a, r) => a + r.amount, 0);
      if (amount > available) throw AppError.conflict('INSUFFICIENT_EARNINGS', 'Amount exceeds available earnings', { available });

      const [p] = await tx
        .insert(payouts)
        .values({ creatorId: userId, amount, method: cp.payoutMethod, details: cp.payoutDetails })
        .returning();

      let left = amount;
      for (const row of avail) {
        if (left === 0) break;
        if (row.amount <= left) {
          await tx.update(creatorEarnings).set({ status: 'withdrawn', payoutId: p!.id }).where(eq(creatorEarnings.id, row.id));
          left -= row.amount;
        } else {
          // split: the withdrawn part stays on the original row, the remainder becomes a new available row
          await tx.insert(creatorEarnings).values({
            creatorId: row.creatorId,
            promptId: row.promptId,
            refId: `split:${row.id}:${p!.id}`,
            gross: 0,
            sharePct: row.sharePct,
            amount: row.amount - left,
            status: 'available',
            availableAt: row.availableAt,
            createdAt: row.createdAt,
          });
          await tx.update(creatorEarnings).set({ amount: left, status: 'withdrawn', payoutId: p!.id }).where(eq(creatorEarnings.id, row.id));
          left = 0;
        }
      }
      return toDto(p!);
    });
  }

  /** Admin (wave 3): requested → approved. Idempotent; other states → 409. */
  async approve(payoutId: string, adminId: string): Promise<PayoutDto> {
    const r = await this.transition(payoutId, adminId, 'approved', ['requested'], async () => {});
    if (r.changed) {
      await this.notifications.notify(r.row.creatorId, {
        type: 'payout_approved',
        title: "Pul yechish so'rovi tasdiqlandi",
        body: `${r.row.amount} kredit`,
        link: '/creator/payouts',
      });
    }
    return toDto(r.row);
  }

  /** Admin (wave 3): approved → paid (money sent). Idempotent. */
  async markPaid(payoutId: string, adminId: string): Promise<PayoutDto> {
    const r = await this.transition(payoutId, adminId, 'paid', ['approved'], async () => {});
    if (r.changed) {
      await this.notifications.notify(r.row.creatorId, {
        type: 'payout_paid',
        title: "Pul kartangizga o'tkazildi",
        body: `${r.row.amount} kredit`,
        link: '/creator/payouts',
      });
    }
    return toDto(r.row);
  }

  /** Admin (wave 3): requested|approved → rejected; the payout's earnings return to available. Idempotent. */
  async reject(payoutId: string, adminId: string, reason: string): Promise<PayoutDto> {
    const r = await this.transition(payoutId, adminId, 'rejected', ['requested', 'approved'], async (tx) => {
      await tx
        .update(creatorEarnings)
        .set({ status: 'available', payoutId: null })
        .where(and(eq(creatorEarnings.payoutId, payoutId), eq(creatorEarnings.status, 'withdrawn')));
    }, reason);
    if (r.changed) {
      await this.notifications.notify(r.row.creatorId, {
        type: 'payout_rejected',
        title: "Pul yechish so'rovi rad etildi",
        body: reason,
        link: '/creator/payouts',
      });
    }
    return toDto(r.row);
  }

  /** pending → available for earnings whose hold period ended (also safe to run from a daily job). */
  async matureAll(): Promise<void> {
    await this.db
      .update(creatorEarnings)
      .set({ status: 'available' })
      .where(and(eq(creatorEarnings.status, 'pending'), lte(creatorEarnings.availableAt, sql`now()`)));
  }

  private async mature(tx: Tx, userId: string) {
    await tx
      .update(creatorEarnings)
      .set({ status: 'available' })
      .where(and(eq(creatorEarnings.creatorId, userId), eq(creatorEarnings.status, 'pending'), lte(creatorEarnings.availableAt, sql`now()`)));
  }

  private async transition(
    payoutId: string,
    adminId: string,
    to: 'approved' | 'paid' | 'rejected',
    from: PayoutRow['status'][],
    effect: (tx: Tx) => Promise<void>,
    reason?: string,
  ): Promise<{ row: PayoutRow; changed: boolean }> {
    return this.db.transaction(async (tx) => {
      const [peek] = await tx.select({ creatorId: payouts.creatorId }).from(payouts).where(eq(payouts.id, payoutId));
      if (!peek) throw AppError.notFound('PAYOUT_NOT_FOUND', 'Payout not found');
      // same lock order as request(): creator row first, then the payout
      await tx.select({ id: creatorProfiles.id }).from(creatorProfiles).where(eq(creatorProfiles.userId, peek.creatorId)).for('update');
      const [p] = await tx.select().from(payouts).where(eq(payouts.id, payoutId)).for('update');
      if (p!.status === to) return { row: p!, changed: false };
      if (!from.includes(p!.status)) throw AppError.conflict('PAYOUT_STATE', `Payout is ${p!.status}`);
      await effect(tx);
      const [row] = await tx
        .update(payouts)
        .set({ status: to, reviewedBy: adminId, reviewedAt: new Date(), ...(reason !== undefined ? { reason } : {}) })
        .where(eq(payouts.id, payoutId))
        .returning();
      return { row: row!, changed: true };
    });
  }
}
