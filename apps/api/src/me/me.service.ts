import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { and, eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { LOCALES } from '@promtis/core';
import { loadPublicUser, type PublicUser } from '../auth/public-user';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { PERSONAS, ledgerEntries, users } from '../db/schema';
import { NotificationsService } from '../notifications/notifications.service';
import { WalletService, type Balance } from '../wallet/wallet.service';

/** `GET /me` user: PublicUser + unread notification count (home header bell dot). */
export type MeUser = PublicUser & { unreadNotifications: number };

/** Niche ids are short slugs chosen by the web (food, beauty, fashion, kids, ...). */
const NICHE = z.string().regex(/^[a-z][a-z_]{1,23}$/);

export const patchMeBody = z
  .object({
    locale: z.enum(LOCALES).optional(),
    displayName: z
      .string()
      .trim()
      .min(1)
      .max(60)
      .optional(),
    persona: z.enum(PERSONAS).nullable().optional(),
    niches: z
      .array(NICHE)
      .max(12)
      .transform((a) => [...new Set(a)])
      .optional(),
  })
  .strict();
export type PatchMeBody = z.infer<typeof patchMeBody>;

@Injectable()
export class MeService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(WalletService) private readonly wallet: WalletService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
  ) {}

  async user(userId: string): Promise<MeUser> {
    const user = await loadPublicUser(this.db, userId);
    if (!user) throw new UnauthorizedException();
    return { ...user, unreadNotifications: await this.notifications.unreadCount(userId) };
  }

  async me(userId: string): Promise<{ user: MeUser; balance: Balance }> {
    const user = await this.user(userId);
    return { user, balance: await this.wallet.getBalance(userId) };
  }

  async patch(userId: string, body: PatchMeBody): Promise<{ user: MeUser }> {
    const set: Partial<typeof users.$inferInsert> = {};
    if (body.locale !== undefined) set.locale = body.locale;
    if (body.displayName !== undefined) set.displayName = body.displayName;
    if (body.persona !== undefined) set.persona = body.persona;
    if (body.niches !== undefined) set.niches = body.niches;
    if (Object.keys(set).length > 0) await this.db.update(users).set(set).where(eq(users.id, userId));
    return { user: await this.user(userId) };
  }

  /**
   * Sets onboarded_at once (repeat calls keep the first timestamp). Returns the welcome bonus the
   * ledger actually holds for this user (0 if none was granted, e.g. a repeat Telegram identity).
   */
  async completeOnboarding(userId: string): Promise<{ user: MeUser; balance: Balance; welcomeBonus: number }> {
    await this.db
      .update(users)
      .set({ onboardedAt: sql`coalesce(${users.onboardedAt}, now())` })
      .where(eq(users.id, userId));
    const [w] = await this.db
      .select({ total: sql<number>`coalesce(sum(${ledgerEntries.amount}), 0)::int` })
      .from(ledgerEntries)
      .where(and(eq(ledgerEntries.userId, userId), eq(ledgerEntries.reason, 'welcome')));
    const { user, balance } = await this.me(userId);
    return { user, balance, welcomeBonus: Number(w?.total ?? 0) };
  }
}
