import { Inject, Injectable, Logger } from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import { AppError } from '../common/errors';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { creatorEarnings, creatorProfiles, promptPurchases, prompts, users } from '../db/schema';
import { NotificationsService } from '../notifications/notifications.service';
import { WalletService, type Balance } from '../wallet/wallet.service';
import { PromptsService } from './prompts.service';

/** Creator share (design §5.6): 80%, or 95% when the buyer came through the creator's own link. */
export const SHARE_DEFAULT = 80;
export const SHARE_VIA_REF = 95;
export const EARNING_HOLD_DAYS = 14;

export function creatorAmount(gross: number, sharePct: number): number {
  return Math.floor((gross * sharePct) / 100);
}

export interface PurchaseResult {
  purchase: { id: string; promptId: string; priceCredits: number; viaRef: boolean; createdAt: string };
  /** true when the user already owned it (idempotent replay) */
  alreadyOwned: boolean;
  body: string;
  balance: Balance;
}

@Injectable()
export class PurchaseService {
  private readonly log = new Logger('PromptPurchase');

  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(WalletService) private readonly wallet: WalletService,
    @Inject(PromptsService) private readonly promptsSvc: PromptsService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
  ) {}

  /** Does `ref` identify the author's own referral link (user referral code or creator ref code)? */
  private async isAuthorRef(authorId: string, ref: string | undefined): Promise<boolean> {
    if (!ref) return false;
    const code = ref.trim().toUpperCase();
    const [row] = await this.db
      .select({ id: users.id })
      .from(users)
      .leftJoin(creatorProfiles, eq(creatorProfiles.userId, users.id))
      .where(and(eq(users.id, authorId), sql`(upper(${users.referralCode}) = ${code} or upper(coalesce(${creatorProfiles.refCode}, '')) = ${code})`));
    return Boolean(row);
  }

  /**
   * Buy an open paid prompt. One DB transaction: lock buyer → (already owned? return it) →
   * reserve(price, marketplace = cash only) → purchase row (hold_id) → settle → creator earning
   * (pending, available in 14 days) → sales counter. Concurrent calls serialize on the buyer row,
   * so a user is charged at most once per prompt.
   */
  async purchase(idOrSlug: string, userId: string, ref?: string): Promise<PurchaseResult> {
    const p = await this.promptsSvc.load(idOrSlug, userId);
    if (p.status !== 'published') throw AppError.notFound('PROMPT_NOT_FOUND', 'Prompt not found');
    if (p.kind === 'free') throw AppError.badRequest('PROMPT_FREE', 'Free prompts are not sold');
    if (p.kind === 'closed_recipe') throw AppError.badRequest('PROMPT_NOT_FOR_SALE', 'Closed recipes run inside Promtis');
    if (p.authorId === userId) throw AppError.badRequest('OWN_PROMPT', 'You are the author');
    if (p.priceCredits <= 0) throw AppError.badRequest('PROMPT_FREE', 'Prompt has no price');

    const viaRef = p.authorId ? await this.isAuthorRef(p.authorId, ref) : false;

    const out = await this.db.transaction(async (tx) => {
      await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');
      const [existing] = await tx
        .select()
        .from(promptPurchases)
        .where(and(eq(promptPurchases.userId, userId), eq(promptPurchases.promptId, p.id)));
      if (existing) return { row: existing, alreadyOwned: true };

      // WalletService bound to this transaction: its own transactions become savepoints, so the
      // hold, purchase, settle and earning commit (or roll back) together.
      const w = new WalletService(tx as unknown as Db);
      const hold = await w.reserve(userId, p.priceCredits, 'marketplace', `prompt:${p.id}`);
      const [row] = await tx
        .insert(promptPurchases)
        .values({ userId, promptId: p.id, priceCredits: p.priceCredits, holdId: hold.holdId, viaRef })
        .returning();
      await w.settle(hold.holdId);
      if (p.authorId) {
        const sharePct = viaRef ? SHARE_VIA_REF : SHARE_DEFAULT;
        await tx
          .insert(creatorEarnings)
          .values({
            creatorId: p.authorId,
            promptId: p.id,
            purchaseId: row!.id,
            gross: p.priceCredits,
            sharePct,
            amount: creatorAmount(p.priceCredits, sharePct),
            status: 'pending',
            availableAt: new Date(Date.now() + EARNING_HOLD_DAYS * 86_400_000),
          })
          .onConflictDoNothing({ target: creatorEarnings.purchaseId });
      }
      await tx.update(prompts).set({ salesCount: sql`${prompts.salesCount} + 1` }).where(eq(prompts.id, p.id));
      return { row: row!, alreadyOwned: false };
    });

    if (!out.alreadyOwned && p.authorId) {
      const sharePct = viaRef ? SHARE_VIA_REF : SHARE_DEFAULT;
      // best effort: a failed notification never fails a paid purchase
      await this.notifications
        .notify(p.authorId, {
          type: 'prompt_sold',
          title: `“${p.title}” sotildi`,
          body: `+${creatorAmount(p.priceCredits, sharePct)} kredit (${sharePct}%) — 14 kundan keyin yechib olish mumkin.`,
          link: '/creator',
        })
        .catch((e: unknown) => this.log.warn(`notify failed: ${e instanceof Error ? e.message : 'unknown'}`));
    }

    return {
      purchase: {
        id: out.row.id,
        promptId: p.id,
        priceCredits: out.row.priceCredits,
        viaRef: out.row.viaRef,
        createdAt: out.row.createdAt.toISOString(),
      },
      alreadyOwned: out.alreadyOwned,
      body: p.body,
      balance: await this.wallet.getBalance(userId),
    };
  }
}
