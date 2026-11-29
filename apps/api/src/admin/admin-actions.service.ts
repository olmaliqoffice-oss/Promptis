import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { and, eq, inArray, sql } from 'drizzle-orm';
import { AppError } from '../common/errors';
import { PayoutsService } from '../creator/payouts.service';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { auditLog, comments, ledgerEntries, prompts, reports, userSettings, users } from '../db/schema';
import { NotificationsService } from '../notifications/notifications.service';

export type AdminAction =
  | 'user.credit_adjust'
  | 'user.block'
  | 'user.unblock'
  | 'payout.approve'
  | 'payout.reject'
  | 'prompt.publish'
  | 'prompt.reject'
  | 'prompt.hide'
  | 'comment.approve'
  | 'comment.hide'
  | 'report.resolve';

export const ADMIN_ACTIONS: readonly AdminAction[] = [
  'user.credit_adjust',
  'user.block',
  'user.unblock',
  'payout.approve',
  'payout.reject',
  'prompt.publish',
  'prompt.reject',
  'prompt.hide',
  'comment.approve',
  'comment.hide',
  'report.resolve',
];

export interface AdminActor {
  userId?: string;
  agentKey?: string;
}

type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
type Payload = Record<string, unknown>;

const str = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');

/**
 * The single place where admin mutations happen. Dashboard controllers and the AI office's approvals
 * both call `execute`, so rules + audit are identical. Every call writes one `audit_log` row
 * (actor_id = actor.userId or null, data.agent = agentKey, before/after). Money actions run in one
 * transaction with the user row locked and are idempotent by ledger key `admin:<requestId>`.
 */
@Injectable()
export class AdminActionsService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(PayoutsService) private readonly payouts: PayoutsService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
  ) {}

  async execute(action: AdminAction, targetId: string, payload: Payload, actor: AdminActor): Promise<{ ok: true; result: string }> {
    if (!ADMIN_ACTIONS.includes(action)) throw AppError.badRequest('UNKNOWN_ACTION', `Unknown admin action ${action}`);
    if (!/^[0-9a-f-]{36}$/i.test(targetId)) throw AppError.badRequest('VALIDATION', 'targetId must be a uuid');
    const p = payload ?? {};
    switch (action) {
      case 'user.credit_adjust':
        return this.creditAdjust(targetId, p, actor);
      case 'user.block':
        return this.setBlocked(targetId, true, p, actor);
      case 'user.unblock':
        return this.setBlocked(targetId, false, p, actor);
      case 'payout.approve':
        return this.payoutApprove(targetId, p, actor);
      case 'payout.reject':
        return this.payoutReject(targetId, p, actor);
      case 'prompt.publish':
        return this.promptSet(targetId, action, 'published', ['review', 'needs_fix', 'hidden'], p, actor);
      case 'prompt.reject':
        return this.promptSet(targetId, action, 'rejected', ['review', 'needs_fix'], p, actor);
      case 'prompt.hide':
        return this.promptSet(targetId, action, 'hidden', ['draft', 'review', 'published', 'needs_fix', 'rejected'], p, actor);
      case 'comment.approve':
        return this.commentSet(targetId, action, 'visible', ['pending', 'hidden', 'rejected'], p, actor);
      case 'comment.hide':
        return this.commentSet(targetId, action, 'hidden', ['pending', 'visible', 'rejected'], p, actor);
      case 'report.resolve':
        return this.reportResolve(targetId, p, actor);
    }
  }

  private async audit(ex: Pick<Db, 'insert'>, actor: AdminActor, action: string, targetType: string, targetId: string, data: Payload) {
    await ex.insert(auditLog).values({
      actorId: actor.userId ?? null,
      action,
      targetType,
      targetId,
      data: { ...(actor.agentKey ? { agent: actor.agentKey } : {}), ...data },
    });
  }

  // ---- money -----------------------------------------------------------------------------------

  private async creditAdjust(userId: string, p: Payload, actor: AdminActor) {
    const amount = p.amount;
    if (typeof amount !== 'number' || !Number.isSafeInteger(amount) || amount === 0) {
      throw AppError.badRequest('VALIDATION', 'amount must be a non-zero integer');
    }
    const reason = str(p.reason);
    if (reason.length < 3) throw AppError.badRequest('REASON_REQUIRED', 'reason is required');
    // Gifts/compensation go to the bonus pot by default: bonus credits are not spendable on the
    // marketplace, so admin gifts can never become creator payouts. 'cash' only for refunds.
    const pot = p.pot === undefined ? 'bonus' : p.pot;
    if (pot !== 'bonus' && pot !== 'cash') throw AppError.badRequest('VALIDATION', "pot must be 'bonus' or 'cash'");
    const requestId = str(p.requestId) || randomUUID();
    const key = `admin:${requestId}`;

    return this.db.transaction(async (tx) => {
      const [u] = await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');
      if (!u) throw AppError.notFound('USER_NOT_FOUND', 'User not found');
      const [dup] = await tx.select({ id: ledgerEntries.id }).from(ledgerEntries).where(eq(ledgerEntries.idempotencyKey, key));
      if (dup) return { ok: true as const, result: `Allaqachon bajarilgan (${amount > 0 ? '+' : ''}${amount} kredit)` };

      const before = await this.potBalance(tx, userId, pot);
      if (before + amount < 0) throw AppError.conflict('INSUFFICIENT_FUNDS', 'Balance would go negative', { balance: before });
      await tx.insert(ledgerEntries).values({
        userId,
        pot,
        amount,
        reason: `admin_adjust:${reason}`.slice(0, 200),
        refId: `user:${userId}`,
        idempotencyKey: key,
      });
      await this.audit(tx, actor, 'user.credit_adjust', 'user', userId, {
        amount,
        pot,
        reason,
        requestId,
        before: { [pot]: before },
        after: { [pot]: before + amount },
      });
      return { ok: true as const, result: `${amount > 0 ? '+' : ''}${amount} kredit (balans ${before} → ${before + amount})` };
    });
  }

  private async potBalance(tx: Tx, userId: string, pot: 'bonus' | 'cash'): Promise<number> {
    const [r] = await tx
      .select({ s: sql<number>`coalesce(sum(${ledgerEntries.amount}), 0)::int` })
      .from(ledgerEntries)
      .where(and(eq(ledgerEntries.userId, userId), eq(ledgerEntries.pot, pot)));
    return r!.s;
  }

  private requireActor(actor: AdminActor): string {
    if (!actor.userId) throw AppError.badRequest('ACTOR_REQUIRED', 'A human admin must perform this action');
    return actor.userId;
  }

  private async payoutApprove(id: string, p: Payload, actor: AdminActor) {
    const adminId = this.requireActor(actor);
    const dto = await this.payouts.approve(id, adminId);
    await this.audit(this.db, actor, 'payout.approve', 'payout', id, { amount: dto.amount, before: { status: 'requested' }, after: { status: dto.status }, reason: str(p.reason) || null });
    return { ok: true as const, result: `To'lov tasdiqlandi (${dto.amount} kredit)` };
  }

  private async payoutReject(id: string, p: Payload, actor: AdminActor) {
    const adminId = this.requireActor(actor);
    const reason = str(p.reason);
    if (reason.length < 3) throw AppError.badRequest('REASON_REQUIRED', 'reason is required');
    const dto = await this.payouts.reject(id, adminId, reason);
    await this.audit(this.db, actor, 'payout.reject', 'payout', id, { amount: dto.amount, reason, after: { status: dto.status } });
    return { ok: true as const, result: `To'lov rad etildi (${dto.amount} kredit)` };
  }

  // ---- users -----------------------------------------------------------------------------------

  /** No `blocked` column exists (no migrations allowed): a block is `user_settings.deleted_at`, which AuthGuard/RolesGuard already reject with 401. */
  private async setBlocked(userId: string, block: boolean, p: Payload, actor: AdminActor) {
    return this.db.transaction(async (tx) => {
      const [u] = await tx.select({ role: users.role }).from(users).where(eq(users.id, userId)).for('update');
      if (!u) throw AppError.notFound('USER_NOT_FOUND', 'User not found');
      if (block && u.role === 'admin') throw AppError.conflict('CANNOT_BLOCK_ADMIN', 'Admins cannot be blocked');
      const [s] = await tx.select({ deletedAt: userSettings.deletedAt }).from(userSettings).where(eq(userSettings.userId, userId));
      const was = !!s?.deletedAt;
      if (was !== block) {
        if (block) {
          await tx
            .insert(userSettings)
            .values({ userId, deletedAt: new Date() })
            .onConflictDoUpdate({ target: userSettings.userId, set: { deletedAt: new Date(), updatedAt: new Date() } });
        } else {
          await tx.update(userSettings).set({ deletedAt: null, updatedAt: new Date() }).where(eq(userSettings.userId, userId));
        }
        await this.audit(tx, actor, block ? 'user.block' : 'user.unblock', 'user', userId, {
          reason: str(p.reason) || null,
          before: { blocked: was },
          after: { blocked: block },
        });
      }
      return { ok: true as const, result: block ? (was ? 'Allaqachon bloklangan' : 'Foydalanuvchi bloklandi') : was ? 'Blok olib tashlandi' : 'Bloklanmagan edi' };
    });
  }

  // ---- moderation ------------------------------------------------------------------------------

  private async promptSet(
    id: string,
    action: AdminAction,
    to: 'published' | 'rejected' | 'hidden',
    from: (typeof prompts.$inferSelect.status)[],
    p: Payload,
    actor: AdminActor,
  ) {
    const reason = str(p.reason);
    if (to !== 'published' && reason.length < 3) throw AppError.badRequest('REASON_REQUIRED', 'reason is required');
    const r = await this.db.transaction(async (tx) => {
      const [row] = await tx.select().from(prompts).where(eq(prompts.id, id)).for('update');
      if (!row) throw AppError.notFound('PROMPT_NOT_FOUND', 'Prompt not found');
      if (row.status === to) return { row, changed: false };
      if (!from.includes(row.status)) throw AppError.conflict('PROMPT_STATE', `Prompt is ${row.status}`);
      await tx
        .update(prompts)
        .set({
          status: to,
          statusReason: to === 'published' ? null : reason,
          updatedAt: new Date(),
          ...(to === 'published' ? { publishedAt: sql`coalesce(${prompts.publishedAt}, now())` } : {}),
        })
        .where(eq(prompts.id, id));
      await this.audit(tx, actor, action, 'prompt', id, { reason: reason || null, before: { status: row.status }, after: { status: to } });
      return { row, changed: true };
    });
    if (r.changed && r.row.authorId && to !== 'hidden') {
      await this.notifications.notify(r.row.authorId, {
        type: to === 'published' ? 'prompt_published' : 'prompt_rejected',
        title: to === 'published' ? 'Promptingiz chop etildi' : 'Promptingiz rad etildi',
        body: r.row.title,
      });
    }
    const label = { published: 'chop etildi', rejected: 'rad etildi', hidden: 'yashirildi' }[to];
    return { ok: true as const, result: `Prompt ${label}${r.changed ? '' : ' (avval ham shunday edi)'}` };
  }

  private async commentSet(
    id: string,
    action: AdminAction,
    to: 'visible' | 'hidden',
    from: (typeof comments.$inferSelect.status)[],
    p: Payload,
    actor: AdminActor,
  ) {
    return this.db.transaction(async (tx) => {
      const [row] = await tx.select({ status: comments.status }).from(comments).where(eq(comments.id, id)).for('update');
      if (!row) throw AppError.notFound('COMMENT_NOT_FOUND', 'Comment not found');
      if (row.status === to) return { ok: true as const, result: 'Avval ham shunday edi' };
      if (!from.includes(row.status)) throw AppError.conflict('COMMENT_STATE', `Comment is ${row.status}`);
      await tx
        .update(comments)
        .set({ status: to, statusReason: to === 'hidden' ? str(p.reason) || 'admin' : null })
        .where(eq(comments.id, id));
      await this.audit(tx, actor, action, 'comment', id, { reason: str(p.reason) || null, before: { status: row.status }, after: { status: to } });
      return { ok: true as const, result: to === 'visible' ? 'Izoh tasdiqlandi' : 'Izoh yashirildi' };
    });
  }

  private async reportResolve(id: string, p: Payload, actor: AdminActor) {
    const to = p.dismiss === true ? 'dismissed' : 'resolved';
    return this.db.transaction(async (tx) => {
      const [row] = await tx.select({ status: reports.status }).from(reports).where(eq(reports.id, id)).for('update');
      if (!row) throw AppError.notFound('REPORT_NOT_FOUND', 'Report not found');
      if (row.status !== 'open') return { ok: true as const, result: `Shikoyat avval yopilgan (${row.status})` };
      await tx.update(reports).set({ status: to, resolvedBy: actor.userId ?? null, resolvedAt: new Date() }).where(inArray(reports.id, [id]));
      await this.audit(tx, actor, 'report.resolve', 'report', id, { reason: str(p.reason) || null, before: { status: 'open' }, after: { status: to } });
      return { ok: true as const, result: to === 'resolved' ? 'Shikoyat hal qilindi' : 'Shikoyat rad etildi' };
    });
  }
}
