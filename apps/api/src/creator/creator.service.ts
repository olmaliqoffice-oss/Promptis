import { Inject, Injectable } from '@nestjs/common';
import { and, asc, desc, eq, gte, inArray, ne, notInArray, sql } from 'drizzle-orm';
import { AiService } from '../ai/ai.service';
import { AppError } from '../common/errors';
import { parseOrThrow } from '../common/zod';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import {
  creatorEarnings,
  creatorProfiles,
  payouts,
  promptProofs,
  promptPurchases,
  promptReviews,
  prompts,
  reports,
  users,
  videoProjects,
} from '../db/schema';
import { NotificationsService } from '../notifications/notifications.service';
import { StorageService } from '../storage/storage.service';
import {
  applySchema,
  decideReview,
  describePayout,
  isTrusted,
  maskPayoutDetails,
  parseVariables,
  payoutMethodSchema,
  promptInputSchema,
  type PromptInput,
  type ReviewDecision,
} from './rules';
import { mostSimilar } from './text-similarity';

type CreatorRow = typeof creatorProfiles.$inferSelect;

export interface CreatorDto {
  status: CreatorRow['status'];
  displayName: string;
  handle: string | null;
  country: string;
  payoutMethod: CreatorRow['payoutMethod'];
  /** masked only, e.g. "8600 **** **** 4417" */
  payoutMasked: string | null;
  payout: { brand: string; last4: string } | null;
  refCode: string | null;
  termsAcceptedAt: string | null;
  trusted: boolean;
}

export interface MyPromptDto {
  id: string;
  title: string;
  status: string;
  /** machine reason codes (needs_fix / rejected / review), e.g. ["link"]; may be free text from a moderator */
  reasons: string[];
  kind: string;
  type: string;
  priceCredits: number;
  authorFeeCredits: number;
  coverUrl: string | null;
  views: number;
  copies: number;
  purchases: number;
  /** (copies + purchases) / views, 0..1 */
  conversion: number;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface EarningsSummary {
  pending: number;
  available: number;
  withdrawn: number;
  /** sum of open (requested) payouts — already counted in `withdrawn` */
  inReview: number;
  nextAvailableAt: string | null;
  period: '7d' | '30d' | 'all';
  sales: number;
  earned: number;
  daily: { date: string; sales: number; amount: number }[];
}

const DAY = 24 * 3600 * 1000;
/** Tashkent (UTC+5, no DST) for "per day" buckets */
const TZ_OFFSET = 5 * 3600 * 1000;
const dayKey = (d: Date) => new Date(d.getTime() + TZ_OFFSET).toISOString().slice(0, 10);
const VIDEO_EXT = /\.(mp4|webm|mov)$/i;

const REVIEW_NOTICE: Record<ReviewDecision, { type: string; title: string }> = {
  published: { type: 'prompt_published', title: 'Promptingiz chop etildi' },
  review: { type: 'prompt_review', title: 'Promptingiz tekshiruvga yuborildi' },
  needs_fix: { type: 'prompt_needs_fix', title: 'Promptni tuzatish kerak' },
  rejected: { type: 'prompt_rejected', title: 'Prompt rad etildi' },
};

@Injectable()
export class CreatorService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(AiService) private readonly ai: AiService,
    @Inject(StorageService) private readonly storage: StorageService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
  ) {}

  /* ---------------------------------------------------------------- profile */

  async getProfile(userId: string): Promise<CreatorDto | null> {
    const [row] = await this.db.select().from(creatorProfiles).where(eq(creatorProfiles.userId, userId));
    if (!row) return null;
    return this.toDto(row, await this.trustOf(userId));
  }

  /** Become a creator (§5.6): light checks → active profile, role creator. Re-applying updates the details. */
  async apply(userId: string, raw: unknown): Promise<CreatorDto> {
    const input = parseOrThrow(applySchema, raw);
    if (input.country === 'UZ' && input.payoutMethod === 'kaspi') {
      throw AppError.badRequest('METHOD_NOT_AVAILABLE', 'Kaspi is available for Kazakhstan only');
    }
    const masked = maskPayoutDetails(input.payoutMethod, input.payoutNumber);
    if (!masked) throw AppError.badRequest('INVALID_PAYOUT_DETAILS', 'Invalid card or phone number');

    await this.db.transaction(async (tx) => {
      const [u] = await tx
        .select({ role: users.role, referralCode: users.referralCode })
        .from(users)
        .where(eq(users.id, userId))
        .for('update');
      if (!u) throw AppError.notFound('USER_NOT_FOUND', 'User not found');
      const [existing] = await tx.select().from(creatorProfiles).where(eq(creatorProfiles.userId, userId));
      if (existing?.status === 'blocked') throw AppError.forbidden('CREATOR_BLOCKED', 'Creator account is blocked');
      const values = {
        displayName: input.displayName,
        country: input.country,
        payoutMethod: input.payoutMethod,
        payoutDetails: masked,
        termsAcceptedAt: new Date(),
        status: 'active' as const,
      };
      if (existing) {
        await tx.update(creatorProfiles).set(values).where(eq(creatorProfiles.userId, userId));
      } else {
        await tx.insert(creatorProfiles).values({ userId, ...values, refCode: u.referralCode });
      }
      if (u.role === 'user') await tx.update(users).set({ role: 'creator' }).where(eq(users.id, userId));
    });
    return (await this.getProfile(userId))!;
  }

  async updatePayoutMethod(userId: string, raw: unknown): Promise<CreatorDto> {
    const input = parseOrThrow(payoutMethodSchema, raw);
    const cp = await this.requireCreator(userId);
    if (cp.country === 'UZ' && input.payoutMethod === 'kaspi') {
      throw AppError.badRequest('METHOD_NOT_AVAILABLE', 'Kaspi is available for Kazakhstan only');
    }
    const masked = maskPayoutDetails(input.payoutMethod, input.payoutNumber);
    if (!masked) throw AppError.badRequest('INVALID_PAYOUT_DETAILS', 'Invalid card or phone number');
    await this.db
      .update(creatorProfiles)
      .set({ payoutMethod: input.payoutMethod, payoutDetails: masked })
      .where(eq(creatorProfiles.userId, userId));
    return (await this.getProfile(userId))!;
  }

  /* ---------------------------------------------------------------- prompts */

  async submit(userId: string, raw: unknown): Promise<{ id: string; status: ReviewDecision; reasons: string[] }> {
    const input = parseOrThrow(promptInputSchema, raw);
    await this.requireCreator(userId);
    const proofs = await this.resolveProofs(userId, input);
    const id = await this.db.transaction(async (tx) => {
      const [row] = await tx
        .insert(prompts)
        .values({ authorId: userId, ...this.promptValues(input, proofs.coverUrl), status: 'review' })
        .returning({ id: prompts.id });
      await tx.insert(promptProofs).values(proofs.rows.map((p) => ({ ...p, promptId: row!.id })));
      return row!.id;
    });
    const r = await this.review(id, userId, input);
    return { id, ...r };
  }

  /** Edit → full replacement + re-review (old buyers keep access to the new version). */
  async update(userId: string, promptId: string, raw: unknown): Promise<{ id: string; status: ReviewDecision; reasons: string[] }> {
    const input = parseOrThrow(promptInputSchema, raw);
    await this.requireCreator(userId);
    const [p] = await this.db.select().from(prompts).where(eq(prompts.id, promptId));
    if (!p || p.authorId !== userId) throw AppError.notFound('PROMPT_NOT_FOUND', 'Prompt not found');
    if (p.status === 'hidden') throw AppError.conflict('PROMPT_HIDDEN', 'Hidden by moderation');
    if (p.kind !== input.kind) {
      const [sold] = await this.db.select({ id: promptPurchases.id }).from(promptPurchases).where(eq(promptPurchases.promptId, promptId)).limit(1);
      if (sold) throw AppError.conflict('KIND_LOCKED', 'Sale type cannot change after the first sale');
    }
    const proofs = await this.resolveProofs(userId, input);
    await this.db.transaction(async (tx) => {
      await tx
        .update(prompts)
        .set({ ...this.promptValues(input, proofs.coverUrl), status: 'review', statusReason: null, updatedAt: new Date() })
        .where(eq(prompts.id, promptId));
      await tx.delete(promptProofs).where(eq(promptProofs.promptId, promptId));
      await tx.insert(promptProofs).values(proofs.rows.map((r) => ({ ...r, promptId })));
    });
    const r = await this.review(promptId, userId, input);
    return { id: promptId, ...r };
  }

  async listMine(userId: string): Promise<MyPromptDto[]> {
    const purchases = sql<number>`(select count(*)::int from prompt_purchases where prompt_purchases.prompt_id = prompts.id)`;
    const rows = await this.db
      .select({
        id: prompts.id,
        title: prompts.title,
        status: prompts.status,
        statusReason: prompts.statusReason,
        kind: prompts.kind,
        type: prompts.type,
        priceCredits: prompts.priceCredits,
        authorFeeCredits: prompts.authorFeeCredits,
        coverUrl: prompts.coverUrl,
        views: prompts.viewsCount,
        copies: prompts.copiesCount,
        purchases,
        ratingAvg: prompts.ratingAvg,
        ratingCount: prompts.ratingCount,
        createdAt: prompts.createdAt,
        updatedAt: prompts.updatedAt,
      })
      .from(prompts)
      .where(eq(prompts.authorId, userId))
      .orderBy(desc(prompts.updatedAt));
    return rows.map(({ statusReason, ...r }) => ({
      ...r,
      reasons: statusReason ? statusReason.split(',').map((s) => s.trim()).filter(Boolean) : [],
      purchases: Number(r.purchases),
      conversion: r.views > 0 ? Math.min(1, (r.copies + Number(r.purchases)) / r.views) : 0,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));
  }

  /** Full prompt for the edit form (author only). */
  async getMine(userId: string, promptId: string) {
    const [p] = await this.db.select().from(prompts).where(eq(prompts.id, promptId));
    if (!p || p.authorId !== userId) throw AppError.notFound('PROMPT_NOT_FOUND', 'Prompt not found');
    const proofs = await this.db
      .select({ mediaUrl: promptProofs.mediaUrl, mediaType: promptProofs.mediaType, source: promptProofs.source })
      .from(promptProofs)
      .where(eq(promptProofs.promptId, promptId))
      .orderBy(asc(promptProofs.sort));
    return {
      id: p.id,
      title: p.title,
      description: p.description,
      kind: p.kind,
      type: p.type,
      models: p.models,
      niche: p.niche,
      tags: p.tags,
      language: p.language,
      body: p.body,
      variables: p.variables,
      priceCredits: p.priceCredits,
      authorFeeCredits: p.authorFeeCredits,
      status: p.status,
      reasons: p.statusReason ? p.statusReason.split(',') : [],
      coverUrl: p.coverUrl,
      proofs,
    };
  }

  /* ---------------------------------------------------------------- earnings */

  async earnings(userId: string, period: '7d' | '30d' | 'all' = '30d'): Promise<EarningsSummary> {
    const e = creatorEarnings;
    const [s] = await this.db
      .select({
        pending: sql<number>`coalesce(sum(${e.amount}) filter (where ${e.status} = 'pending' and ${e.availableAt} > now()), 0)::int`,
        available: sql<number>`coalesce(sum(${e.amount}) filter (where ${e.status} = 'available' or (${e.status} = 'pending' and ${e.availableAt} <= now())), 0)::int`,
        withdrawn: sql<number>`coalesce(sum(${e.amount}) filter (where ${e.status} = 'withdrawn'), 0)::int`,
        nextAvailableAt: sql<string | null>`min(${e.availableAt}) filter (where ${e.status} = 'pending' and ${e.availableAt} > now())`,
      })
      .from(e)
      .where(eq(e.creatorId, userId));
    const [open] = await this.db
      .select({ sum: sql<number>`coalesce(sum(${payouts.amount}), 0)::int` })
      .from(payouts)
      .where(and(eq(payouts.creatorId, userId), eq(payouts.status, 'requested')));

    const days = period === '7d' ? 7 : 30;
    const now = Date.now();
    const chartSince = new Date(now - (days - 1) * DAY - ((now + TZ_OFFSET) % DAY));
    const since = period === 'all' ? new Date(0) : chartSince;
    const rows = await this.db
      .select({ amount: e.amount, refId: e.refId, createdAt: e.createdAt, status: e.status })
      .from(e)
      .where(and(eq(e.creatorId, userId), gte(e.createdAt, since < chartSince ? since : chartSince), ne(e.status, 'reversed')));

    const isSale = (r: { refId: string | null }) => !r.refId?.startsWith('split:');
    const inPeriod = rows.filter((r) => r.createdAt >= since);
    const buckets = new Map<string, { sales: number; amount: number }>();
    for (let i = days - 1; i >= 0; i--) buckets.set(dayKey(new Date(now - i * DAY)), { sales: 0, amount: 0 });
    for (const r of rows) {
      const b = buckets.get(dayKey(r.createdAt));
      if (!b) continue;
      b.amount += r.amount;
      if (isSale(r)) b.sales += 1;
    }
    const next = s?.nextAvailableAt ? new Date(s.nextAvailableAt) : null;
    return {
      pending: Number(s?.pending ?? 0),
      available: Number(s?.available ?? 0),
      withdrawn: Number(s?.withdrawn ?? 0),
      inReview: Number(open?.sum ?? 0),
      nextAvailableAt: next ? next.toISOString() : null,
      period,
      sales: inPeriod.filter(isSale).length,
      earned: inPeriod.reduce((a, r) => a + r.amount, 0),
      daily: [...buckets].map(([date, v]) => ({ date, ...v })),
    };
  }

  /* ---------------------------------------------------------------- internals */

  async requireCreator(userId: string): Promise<CreatorRow> {
    const [cp] = await this.db.select().from(creatorProfiles).where(eq(creatorProfiles.userId, userId));
    if (!cp) throw AppError.forbidden('NOT_CREATOR', 'Become a creator first');
    if (cp.status !== 'active') throw AppError.forbidden('CREATOR_BLOCKED', 'Creator account is not active');
    return cp;
  }

  private promptValues(input: PromptInput, coverUrl: string | null) {
    return {
      title: input.title,
      description: input.description,
      body: input.body,
      variables: parseVariables(input.body),
      kind: input.kind,
      type: input.type,
      models: input.models,
      niche: input.niche ?? null,
      tags: input.tags,
      language: input.language,
      priceCredits: input.priceCredits,
      authorFeeCredits: input.authorFeeCredits,
      coverUrl,
    };
  }

  /** Promtis-made proofs come from the creator's own finished studio projects; uploads must exist in storage. */
  private async resolveProofs(userId: string, input: PromptInput) {
    const projectIds = input.proofs.flatMap((p) => ('projectId' in p ? [p.projectId] : []));
    const projects = projectIds.length
      ? await this.db
          .select({ id: videoProjects.id, outputUrl: videoProjects.outputUrl, coverUrl: videoProjects.coverUrl })
          .from(videoProjects)
          .where(and(inArray(videoProjects.id, projectIds), eq(videoProjects.userId, userId), eq(videoProjects.status, 'done')))
      : [];
    const byId = new Map(projects.map((p) => [p.id, p]));
    const seen = new Set<string>();
    let coverUrl: string | null = null;
    const rows = input.proofs.map((p, sort) => {
      let row: { mediaUrl: string; mediaType: 'image' | 'video'; source: 'promtis' | 'uploaded'; sort: number };
      if ('projectId' in p) {
        const proj = byId.get(p.projectId);
        const url = proj?.outputUrl ?? proj?.coverUrl;
        if (!proj || !url) throw AppError.badRequest('PROOF_PROJECT_INVALID', 'Proof video is not one of your finished videos');
        row = { mediaUrl: url, mediaType: proj.outputUrl ? 'video' : 'image', source: 'promtis', sort };
        coverUrl ??= proj.coverUrl;
      } else {
        const key = this.storage.keyFromUrl(p.url);
        if (!key || !this.storage.exists(key)) throw AppError.badRequest('PROOF_NOT_FOUND', 'Uploaded proof not found');
        const isVideo = VIDEO_EXT.test(key);
        row = { mediaUrl: this.storage.urlFor(key), mediaType: isVideo ? 'video' : 'image', source: 'uploaded', sort };
        if (!isVideo) coverUrl ??= row.mediaUrl;
      }
      if (seen.has(row.mediaUrl)) throw AppError.badRequest('PROOF_DUPLICATE', 'The same proof was added twice');
      seen.add(row.mediaUrl);
      return row;
    });
    return { rows, coverUrl };
  }

  /** Review pipeline (§5.6): AI score, duplicate check, new-creator gate, trust → status + notify. */
  private async review(promptId: string, authorId: string, input: PromptInput): Promise<{ status: ReviewDecision; reasons: string[] }> {
    let score: number | null = null;
    let labels: string[] = [];
    try {
      const m = await this.ai.moderate({
        task: 'creator.review',
        userId: authorId,
        refId: promptId,
        text: `${input.title}\n${input.description}\n${input.body}`,
      });
      score = Math.round(m.score);
      labels = m.labels;
    } catch {
      score = null; // provider down → manual review, never a dead end
    }

    const candidates = await this.db
      .select({ id: prompts.id, body: prompts.body })
      .from(prompts)
      .where(and(ne(prompts.id, promptId), notInArray(prompts.status, ['rejected', 'draft'])));
    const dup = mostSimilar(input.body, candidates);

    const [pub] = await this.db
      .select({ n: sql<number>`count(*)::int` })
      .from(prompts)
      .where(and(eq(prompts.authorId, authorId), eq(prompts.status, 'published'), ne(prompts.id, promptId)));
    const trusted = await this.trustOf(authorId);

    const { decision, reasons } = decideReview({ score, labels, similarity: dup.similarity, publishedCount: Number(pub?.n ?? 0), trusted });

    await this.db.transaction(async (tx) => {
      await tx
        .update(prompts)
        .set({
          status: decision,
          statusReason: reasons.length ? reasons.join(',') : null,
          aiScore: score,
          ...(decision === 'published' ? { publishedAt: sql`coalesce(${prompts.publishedAt}, now())` } : {}),
        })
        .where(eq(prompts.id, promptId));
      await tx.insert(promptReviews).values({
        promptId,
        creatorId: authorId,
        aiScore: score ?? 0,
        labels,
        duplicateOfId: dup.similarity > 0 ? dup.id : null,
        similarity: Math.round(dup.similarity * 1000) / 1000,
        decision,
        reasons,
      });
    });

    const n = REVIEW_NOTICE[decision];
    await this.notifications.notify(authorId, { type: n.type, title: n.title, body: input.title, link: '/creator' });
    return { status: decision, reasons };
  }

  private async trustOf(userId: string): Promise<boolean> {
    const [r] = await this.db
      .select({
        rating: sql<number>`coalesce(sum(${prompts.ratingAvg} * ${prompts.ratingCount}) / nullif(sum(${prompts.ratingCount}), 0), 0)::float`,
      })
      .from(prompts)
      .where(and(eq(prompts.authorId, userId), eq(prompts.status, 'published')));
    const [s] = await this.db
      .select({ n: sql<number>`count(*)::int` })
      .from(promptPurchases)
      .innerJoin(prompts, eq(prompts.id, promptPurchases.promptId))
      .where(eq(prompts.authorId, userId));
    const [rep] = await this.db
      .select({ n: sql<number>`count(*)::int` })
      .from(reports)
      .where(
        and(
          eq(reports.status, 'resolved'),
          sql`((${reports.targetType} = 'user' and ${reports.targetId} = ${userId}) or (${reports.targetType} = 'prompt' and ${reports.targetId} in (select ${prompts.id} from ${prompts} where ${prompts.authorId} = ${userId})))`,
        ),
      );
    return isTrusted({ rating: Number(r?.rating ?? 0), sales: Number(s?.n ?? 0), upheldReports: Number(rep?.n ?? 0) });
  }

  private toDto(row: CreatorRow, trusted: boolean): CreatorDto {
    return {
      status: row.status,
      displayName: row.displayName,
      handle: row.handle,
      country: row.country,
      payoutMethod: row.payoutMethod,
      payoutMasked: row.payoutDetails,
      payout: describePayout(row.payoutMethod, row.payoutDetails),
      refCode: row.refCode,
      termsAcceptedAt: row.termsAcceptedAt ? row.termsAcceptedAt.toISOString() : null,
      trusted,
    };
  }
}
