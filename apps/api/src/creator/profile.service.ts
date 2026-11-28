import { Inject, Injectable } from '@nestjs/common';
import { and, eq, gte, ne, sql } from 'drizzle-orm';
import { z } from 'zod';
import { loadPublicUser, type PublicUser } from '../auth/public-user';
import { AppError } from '../common/errors';
import { parseOrThrow } from '../common/zod';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import {
  NOTIFY_CATEGORIES,
  authIdentities,
  brandProfiles,
  contentPlanItems,
  creatorEarnings,
  creatorProfiles,
  payouts,
  promptCopies,
  promptPurchases,
  promptSaves,
  prompts,
  supportRequests,
  userSettings,
  users,
  videoProjects,
  type NotifyPrefs,
} from '../db/schema';
import { NotificationsService } from '../notifications/notifications.service';
import { WalletService, type Balance } from '../wallet/wallet.service';
import { CreatorService, type CreatorDto } from './creator.service';
import { mergePrefs, type NotifyMatrix } from './settings';

const LOCALES = ['uz-Latn', 'uz-Cyrl', 'ru', 'en'] as const;
const channelPrefs = z.object({ inApp: z.boolean().optional(), telegram: z.boolean().optional() }).strict();
export const settingsPatchSchema = z
  .object({
    locale: z.enum(LOCALES).optional(),
    notifications: z.partialRecord(z.enum(NOTIFY_CATEGORIES), channelPrefs).optional(),
  })
  .strict();

export const supportSchema = z.object({
  topic: z.enum(['credits', 'payments', 'selling', 'video', 'other']).default('other'),
  message: z.string().trim().min(5).max(2000),
});
export const SUPPORT_DAILY_LIMIT = 5;

export interface ProfileSummary {
  user: PublicUser;
  balance: Balance;
  stats: {
    videos: number;
    videosDone: number;
    promptsCopied: number;
    promptsBought: number;
    promptsSaved: number;
    /** distinct prompts across copied/bought/saved ("Promptlarim") */
    promptsTotal: number;
    brandProfiles: number;
    planItemsUpcoming: number;
  };
  creator: (CreatorDto & { salesThisMonth: number; earnedThisMonth: number; prompts: number }) | null;
}

export interface SettingsDto {
  locale: string;
  notifications: NotifyMatrix;
  accounts: { provider: 'telegram' | 'google' | 'email'; connected: boolean; available: boolean }[];
}

@Injectable()
export class ProfileService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(WalletService) private readonly wallet: WalletService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
    @Inject(CreatorService) private readonly creators: CreatorService,
  ) {}

  async summary(userId: string): Promise<ProfileSummary> {
    const user = await loadPublicUser(this.db, userId);
    if (!user) throw AppError.notFound('USER_NOT_FOUND', 'User not found');
    const count = sql<number>`count(*)::int`;
    const [[v], [vd], [cp], [bo], [sa], [tot], [bp], [pl]] = await Promise.all([
      this.db.select({ n: count }).from(videoProjects).where(and(eq(videoProjects.userId, userId), ne(videoProjects.status, 'draft'))),
      this.db.select({ n: count }).from(videoProjects).where(and(eq(videoProjects.userId, userId), eq(videoProjects.status, 'done'))),
      this.db.select({ n: sql<number>`count(distinct ${promptCopies.promptId})::int` }).from(promptCopies).where(eq(promptCopies.userId, userId)),
      this.db.select({ n: count }).from(promptPurchases).where(eq(promptPurchases.userId, userId)),
      this.db.select({ n: count }).from(promptSaves).where(eq(promptSaves.userId, userId)),
      this.db.execute<{ n: number }>(sql`select count(*)::int as n from (
          select ${promptCopies.promptId} as p from ${promptCopies} where ${promptCopies.userId} = ${userId}
          union select ${promptPurchases.promptId} from ${promptPurchases} where ${promptPurchases.userId} = ${userId}
          union select ${promptSaves.promptId} from ${promptSaves} where ${promptSaves.userId} = ${userId}) x`).then((r) => rowsOf<{ n: number }>(r)),
      this.db.select({ n: count }).from(brandProfiles).where(eq(brandProfiles.userId, userId)),
      this.db
        .select({ n: count })
        .from(contentPlanItems)
        .where(and(eq(contentPlanItems.userId, userId), gte(contentPlanItems.date, new Date().toISOString().slice(0, 10)))),
    ]);
    const balance = await this.wallet.getBalance(userId);

    let creator: ProfileSummary['creator'] = null;
    const c = await this.creators.getProfile(userId);
    if (c) {
      const monthStart = new Date();
      monthStart.setUTCDate(1);
      monthStart.setUTCHours(0, 0, 0, 0);
      const [m] = await this.db
        .select({
          sales: sql<number>`count(*) filter (where ${creatorEarnings.refId} is null or ${creatorEarnings.refId} not like 'split:%')::int`,
          earned: sql<number>`coalesce(sum(${creatorEarnings.amount}), 0)::int`,
        })
        .from(creatorEarnings)
        .where(and(eq(creatorEarnings.creatorId, userId), gte(creatorEarnings.createdAt, monthStart), ne(creatorEarnings.status, 'reversed')));
      const [pc] = await this.db.select({ n: count }).from(prompts).where(eq(prompts.authorId, userId));
      creator = { ...c, salesThisMonth: Number(m?.sales ?? 0), earnedThisMonth: Number(m?.earned ?? 0), prompts: Number(pc?.n ?? 0) };
    }

    return {
      user,
      balance,
      stats: {
        videos: Number(v?.n ?? 0),
        videosDone: Number(vd?.n ?? 0),
        promptsCopied: Number(cp?.n ?? 0),
        promptsBought: Number(bo?.n ?? 0),
        promptsSaved: Number(sa?.n ?? 0),
        promptsTotal: Number(tot?.n ?? 0),
        brandProfiles: Number(bp?.n ?? 0),
        planItemsUpcoming: Number(pl?.n ?? 0),
      },
      creator,
    };
  }

  async getSettings(userId: string): Promise<SettingsDto> {
    const [u] = await this.db.select({ locale: users.locale }).from(users).where(eq(users.id, userId));
    if (!u) throw AppError.notFound('USER_NOT_FOUND', 'User not found');
    const [s] = await this.db.select().from(userSettings).where(eq(userSettings.userId, userId));
    const ids = await this.db.select({ provider: authIdentities.provider }).from(authIdentities).where(eq(authIdentities.userId, userId));
    const has = (p: string) => ids.some((i) => i.provider === p);
    return {
      locale: u.locale,
      notifications: mergePrefs(s?.notifyPrefs),
      accounts: [
        { provider: 'telegram', connected: has('telegram'), available: true },
        // Google / email sign-in come later (design §5.1); listed so the screen matches Stitch
        { provider: 'google', connected: has('google'), available: false },
        { provider: 'email', connected: has('email'), available: false },
      ],
    };
  }

  async updateSettings(userId: string, raw: unknown): Promise<SettingsDto> {
    const input = parseOrThrow(settingsPatchSchema, raw);
    await this.db.transaction(async (tx) => {
      if (input.locale) await tx.update(users).set({ locale: input.locale }).where(eq(users.id, userId));
      if (input.notifications) {
        const [cur] = await tx.select().from(userSettings).where(eq(userSettings.userId, userId)).for('update');
        const next: NotifyPrefs = { ...(cur?.notifyPrefs ?? {}) };
        for (const [cat, ch] of Object.entries(input.notifications) as [keyof NotifyPrefs, z.infer<typeof channelPrefs>][]) {
          next[cat] = { ...(next[cat] ?? {}), ...ch };
        }
        await tx
          .insert(userSettings)
          .values({ userId, notifyPrefs: next })
          .onConflictDoUpdate({ target: userSettings.userId, set: { notifyPrefs: next, updatedAt: new Date() } });
      }
    });
    return this.getSettings(userId);
  }

  /**
   * Soft delete + anonymize: profile data cleared, sign-in identities detached (a new login creates a
   * fresh account), creator profile blocked and its published prompts hidden. Ledger, purchases and
   * earnings rows stay for accounting. Blocked while a payout request is open.
   */
  async deleteAccount(userId: string): Promise<{ deleted: true }> {
    await this.db.transaction(async (tx) => {
      const [u] = await tx.select({ id: users.id }).from(users).where(eq(users.id, userId)).for('update');
      if (!u) throw AppError.notFound('USER_NOT_FOUND', 'User not found');
      const [open] = await tx
        .select({ id: payouts.id })
        .from(payouts)
        .where(and(eq(payouts.creatorId, userId), eq(payouts.status, 'requested')));
      if (open) throw AppError.conflict('PAYOUT_OPEN', 'Wait until the open payout request is reviewed');

      await tx
        .update(users)
        .set({ displayName: null, avatarUrl: null, persona: null, niches: [], role: sql`case when ${users.role} = 'creator' then 'user' else ${users.role} end` })
        .where(eq(users.id, userId));
      await tx
        .update(authIdentities)
        .set({ provider: sql`'deleted:' || ${authIdentities.provider}`, providerUserId: sql`${authIdentities.id}::text` })
        .where(and(eq(authIdentities.userId, userId), sql`${authIdentities.provider} not like 'deleted:%'`));
      await tx
        .update(creatorProfiles)
        .set({ status: 'blocked', displayName: 'Deleted', handle: null, bio: null, payoutDetails: null })
        .where(eq(creatorProfiles.userId, userId));
      await tx.update(prompts).set({ status: 'hidden', statusReason: 'account_deleted' }).where(and(eq(prompts.authorId, userId), eq(prompts.status, 'published')));
      await tx
        .insert(userSettings)
        .values({ userId, deletedAt: new Date() })
        .onConflictDoUpdate({ target: userSettings.userId, set: { deletedAt: new Date(), updatedAt: new Date() } });
    });
    return { deleted: true };
  }

  async support(userId: string, raw: unknown): Promise<{ id: string }> {
    const input = parseOrThrow(supportSchema, raw);
    const [today] = await this.db
      .select({ n: sql<number>`count(*)::int` })
      .from(supportRequests)
      .where(and(eq(supportRequests.userId, userId), gte(supportRequests.createdAt, new Date(Date.now() - 24 * 3600 * 1000))));
    if (Number(today?.n ?? 0) >= SUPPORT_DAILY_LIMIT) throw AppError.tooMany('SUPPORT_LIMIT', 'Too many support requests today');
    const [row] = await this.db.insert(supportRequests).values({ userId, topic: input.topic, message: input.message }).returning({ id: supportRequests.id });
    const admins = await this.db.select({ id: users.id }).from(users).where(eq(users.role, 'admin')).limit(20);
    for (const a of admins) {
      await this.notifications.notify(a.id, {
        type: 'support',
        title: 'Yangi murojaat',
        body: input.message.slice(0, 140),
        link: `/admin/support/${row!.id}`,
      });
    }
    return { id: row!.id };
  }
}

function rowsOf<T>(r: unknown): T[] {
  // PGlite returns { rows }, node-postgres returns QueryResult { rows } too; be defensive.
  if (Array.isArray(r)) return r as T[];
  return ((r as { rows?: T[] }).rows ?? []) as T[];
}
