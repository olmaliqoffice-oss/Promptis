import { Inject, Injectable, Logger } from '@nestjs/common';
import { and, asc, desc, eq, gt, inArray, ne, or, sql, type SQL } from 'drizzle-orm';
import { AiService } from '../ai/ai.service';
import { AppError } from '../common/errors';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { comments, creatorProfiles, prompts, reports, users, videoProjects } from '../db/schema';
import { NotificationsService } from '../notifications/notifications.service';
import { StorageService } from '../storage/storage.service';
import { decodeCursor, encodeCursor } from './cursor';
import { decideByScore, rejectionReason, type ModDecision } from './moderation';
import type { CommentBody, CommentDTO } from './prompts.dto';
import { PromptsService, type PromptRow } from './prompts.service';
import { bayesianRating, ratingWeight } from './rating';
import { findLeak } from './similarity';

/** Reports from this many distinct users hide the target until a moderator looks at it. */
export const AUTO_HIDE_REPORTS = 3;
/** Only reporters whose account is at least this old and has prior activity count toward auto-hide. */
export const TRUSTED_REPORTER_AGE_DAYS = 7;
const COMMENT_MIN_ACCOUNT_AGE_MS = 24 * 3600_000;

const MIME_BY_EXT: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif' };

const RANK: Record<ModDecision, number> = { visible: 0, pending: 1, rejected: 2 };
const worst = (a: ModDecision, b: ModDecision): ModDecision => (RANK[a] >= RANK[b] ? a : b);

type CommentRow = typeof comments.$inferSelect;

@Injectable()
export class CommentsService {
  private readonly log = new Logger('PromptComments');

  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(AiService) private readonly ai: AiService,
    @Inject(StorageService) private readonly storage: StorageService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
    @Inject(PromptsService) private readonly promptsSvc: PromptsService,
  ) {}

  // ---------------------------------------------------------------- list

  async list(idOrSlug: string, viewerId: string | undefined, kind: 'all' | 'comment' | 'result' | 'variant', limit: number, cursor?: string) {
    const p = await this.promptsSvc.load(idOrSlug, viewerId);
    const offset = decodeCursor(cursor);
    const visibleOrMine = (viewer?: string): SQL =>
      viewer ? or(eq(comments.status, 'visible'), and(eq(comments.userId, viewer), eq(comments.status, 'pending')))! : eq(comments.status, 'visible');
    const kinds = kind === 'all' ? (['comment', 'result', 'variant'] as const) : ([kind] as const);

    const top = await this.selectComments(
      and(eq(comments.promptId, p.id), sql`${comments.parentId} is null`, inArray(comments.kind, [...kinds]), visibleOrMine(viewerId))!,
      [desc(comments.createdAt), desc(comments.id)],
      limit + 1,
      offset,
    );
    const page = top.slice(0, limit);
    const replies = page.length
      ? await this.selectComments(
          and(inArray(comments.parentId, page.map((c) => c.id)), visibleOrMine(viewerId))!,
          [asc(comments.createdAt), asc(comments.id)],
          500,
          0,
        )
      : [];
    const toDto = (r: (typeof top)[number]) => this.toDto(r, p, viewerId);
    const items = page.map((c) => ({
      ...toDto(c),
      replies: replies.filter((r) => r.parentId === c.id).map(toDto),
    }));

    const [counts] = await this.db
      .select({
        all: sql<number>`count(*) filter (where ${comments.kind} in ('comment', 'result', 'variant'))::int`,
        comment: sql<number>`count(*) filter (where ${comments.kind} = 'comment')::int`,
        result: sql<number>`count(*) filter (where ${comments.kind} = 'result')::int`,
        variant: sql<number>`count(*) filter (where ${comments.kind} = 'variant')::int`,
      })
      .from(comments)
      .where(and(eq(comments.promptId, p.id), sql`${comments.parentId} is null`, eq(comments.status, 'visible')));

    return {
      items,
      nextCursor: top.length > limit ? encodeCursor(offset + limit) : null,
      counts: counts ?? { all: 0, comment: 0, result: 0, variant: 0 },
    };
  }

  private selectComments(where: SQL, orderBy: SQL[], limit: number, offset: number) {
    return this.db
      .select({
        c: comments,
        userName: sql<string | null>`coalesce(${creatorProfiles.displayName}, ${users.displayName})`,
        userAvatar: users.avatarUrl,
      })
      .from(comments)
      .innerJoin(users, eq(users.id, comments.userId))
      .leftJoin(creatorProfiles, eq(creatorProfiles.userId, comments.userId))
      .where(where)
      .orderBy(...orderBy)
      .limit(limit)
      .offset(offset)
      .then((rows) => rows.map((r) => ({ ...r.c, userName: r.userName, userAvatar: r.userAvatar })));
  }

  private toDto(r: CommentRow & { userName: string | null; userAvatar: string | null }, p: Pick<PromptRow, 'authorId'>, viewerId?: string): CommentDTO {
    const mine = viewerId !== undefined && r.userId === viewerId;
    return {
      id: r.id,
      kind: r.kind,
      text: r.text,
      mediaUrl: r.mediaUrl,
      mediaFromPromtis: r.mediaFromPromtis,
      stars: r.stars,
      status: r.status,
      statusReason: mine ? r.statusReason : null,
      parentId: r.parentId,
      createdAt: r.createdAt.toISOString(),
      user: { id: r.userId, displayName: r.userName, avatarUrl: r.userAvatar },
      isAuthor: r.userId === p.authorId,
      isMine: mine,
    };
  }

  // ---------------------------------------------------------------- create (pipeline)

  async create(idOrSlug: string, userId: string, body: CommentBody): Promise<{ comment: CommentDTO }> {
    const p = await this.promptsSvc.load(idOrSlug, userId);
    const state = await this.promptsSvc.viewerState(userId, p);

    if (!state.verified && Date.now() - state.accountCreatedAt.getTime() < COMMENT_MIN_ACCOUNT_AGE_MS) {
      throw AppError.forbidden('ACCOUNT_TOO_NEW', 'Accounts can comment after 24 hours (or sign in with Telegram)');
    }

    let parentId: string | null = null;
    if (body.parentId) {
      const [parent] = await this.db
        .select({ id: comments.id, promptId: comments.promptId, parentId: comments.parentId, status: comments.status })
        .from(comments)
        .where(eq(comments.id, body.parentId));
      if (!parent || parent.promptId !== p.id || parent.parentId !== null || parent.status !== 'visible') {
        throw AppError.badRequest('PARENT_INVALID', 'Can only reply to a visible top-level comment');
      }
      if (body.kind !== 'comment') throw AppError.badRequest('REPLY_KIND', 'Replies are plain comments');
      parentId = parent.id;
    }

    if (body.kind === 'variant' && p.kind !== 'free') throw AppError.badRequest('VARIANT_NOT_ALLOWED', 'Variants only on free prompts');
    if ((body.kind === 'comment' || body.kind === 'variant') && body.text.length === 0) throw AppError.badRequest('TEXT_REQUIRED', 'Text is required');

    // --- result media
    let mediaUrl: string | null = null;
    let mediaFromPromtis = false;
    let image: { buffer: Buffer; mime: string } | undefined;
    if (body.kind === 'result') {
      if (state.isAuthor) throw AppError.forbidden('OWN_PROMPT', 'Authors add proofs, not results');
      const used = p.kind === 'free' ? state.copied || state.ran : state.purchased || state.ran;
      if (!used) throw AppError.forbidden('RESULT_NOT_ALLOWED', 'Copy, buy or run the prompt first');
      if (body.projectId) {
        const [proj] = await this.db
          .select({ outputUrl: videoProjects.outputUrl, coverUrl: videoProjects.coverUrl, status: videoProjects.status })
          .from(videoProjects)
          .where(and(eq(videoProjects.id, body.projectId), eq(videoProjects.userId, userId), eq(videoProjects.promptId, p.id)));
        if (!proj || proj.status !== 'done' || !(proj.outputUrl ?? proj.coverUrl)) throw AppError.badRequest('PROJECT_INVALID', 'No finished video from this prompt');
        mediaUrl = proj.outputUrl ?? proj.coverUrl;
        mediaFromPromtis = true;
      } else if (body.mediaUrl) {
        const key = this.storage.keyFromUrl(body.mediaUrl);
        if (!key || !this.storage.exists(key)) throw AppError.badRequest('MEDIA_INVALID', 'Upload the file first (POST /uploads)');
        const ext = key.split('.').pop()?.toLowerCase() ?? '';
        const mime = MIME_BY_EXT[ext];
        if (!mime) throw AppError.badRequest('MEDIA_INVALID', 'Unsupported media');
        mediaUrl = this.storage.urlFor(key);
        image = { buffer: await this.storage.read(key), mime };
      } else {
        throw AppError.badRequest('MEDIA_REQUIRED', 'A result needs an image or a Promtis video');
      }
    }

    // --- 1. text moderation (+ uploaded image scoring in the same call)
    let decision: ModDecision = 'visible';
    let reason: string | null = null;
    let modScore: number | null = null;
    let modLabels: string[] = [];
    if (body.text || image) {
      try {
        const mod = await this.ai.moderate({ task: 'prompts.comment_moderate', userId, refId: p.id, text: body.text || undefined, image });
        modScore = mod.score;
        modLabels = mod.labels;
        decision = decideByScore(mod.score);
        if (decision === 'rejected') reason = rejectionReason(mod.labels);
      } catch (e) {
        // provider down: don't publish unchecked text, queue it for a moderator instead
        this.log.warn(`moderation failed: ${e instanceof Error ? e.message : 'unknown'}`);
        decision = 'pending';
        modLabels = ['moderation_unavailable'];
      }
    }

    // --- 2. paid prompt leak check (every paid body, including this one)
    let leakedPromptId: string | null = null;
    if (body.text && decision !== 'rejected') {
      const paid = await this.db
        .select({ id: prompts.id, body: prompts.body })
        .from(prompts)
        .where(inArray(prompts.kind, ['open_paid', 'closed_recipe']));
      let leak = findLeak(body.text, paid);
      if (!leak) {
        // chunked leak: also check the user's recent comments on this prompt glued together
        const recent = await this.db
          .select({ text: comments.text })
          .from(comments)
          .where(and(eq(comments.promptId, p.id), eq(comments.userId, userId), gt(comments.createdAt, new Date(Date.now() - 24 * 3600_000))))
          .orderBy(desc(comments.createdAt))
          .limit(10);
        if (recent.length > 0) leak = findLeak([...recent.reverse().map((r) => r.text ?? ''), body.text].join(' '), paid);
      }
      if (leak) {
        decision = 'rejected';
        reason = 'LEAK';
        leakedPromptId = leak.promptId;
        modLabels = [...modLabels, 'leak'];
      }
    }

    // --- 3. Promtis-made media is auto-approved (text verdict still applies)
    if (mediaFromPromtis) decision = worst(decision, 'visible');

    const [row] = await this.db
      .insert(comments)
      .values({
        promptId: p.id,
        userId,
        parentId,
        kind: body.kind,
        text: body.text,
        mediaUrl,
        mediaFromPromtis,
        status: decision,
        statusReason: reason,
        modScore,
        modLabels,
      })
      .returning();

    if (leakedPromptId) {
      const [leaked] = await this.db.select({ authorId: prompts.authorId, title: prompts.title }).from(prompts).where(eq(prompts.id, leakedPromptId));
      if (leaked?.authorId && leaked.authorId !== userId) {
        await this.notifications
          .notify(leaked.authorId, {
            type: 'system',
            title: 'Pullik promptingiz himoyalandi',
            body: `“${leaked.title}” matnini izohda tarqatishga urinish bloklandi.`,
            link: `/prompts/${leakedPromptId}`,
          })
          .catch(() => undefined);
      }
    }

    const [u] = await this.db
      .select({ name: sql<string | null>`coalesce(${creatorProfiles.displayName}, ${users.displayName})`, avatar: users.avatarUrl })
      .from(users)
      .leftJoin(creatorProfiles, eq(creatorProfiles.userId, users.id))
      .where(eq(users.id, userId));
    return { comment: this.toDto({ ...row!, userName: u?.name ?? null, userAvatar: u?.avatar ?? null }, p, userId) };
  }

  // ---------------------------------------------------------------- rating

  async rate(idOrSlug: string, userId: string, stars: number): Promise<{ myRating: number; ratingAvg: number; ratingCount: number }> {
    const p = await this.promptsSvc.load(idOrSlug, userId);
    const state = await this.promptsSvc.viewerState(userId, p);
    if (state.isAuthor) throw AppError.forbidden('OWN_PROMPT', 'Authors cannot rate their own prompt');
    const weight = ratingWeight({ purchased: state.purchased, ran: state.ran, copied: state.copied, accountCreatedAt: state.accountCreatedAt });
    if (weight === null) throw AppError.forbidden('RATING_NOT_ALLOWED', 'Copy, buy or run the prompt first');

    return this.db.transaction(async (tx) => {
      // serialize ratings of one prompt so the aggregate is computed from a consistent set
      const [locked] = await tx
        .select({ ratingAvg: prompts.ratingAvg, ratingCount: prompts.ratingCount, baseCount: prompts.ratingBaseCount, baseSum: prompts.ratingBaseSum })
        .from(prompts)
        .where(eq(prompts.id, p.id))
        .for('update');
      let baseCount = locked!.baseCount;
      let baseSum = locked!.baseSum;
      if (baseCount === null || baseSum === null) {
        // first real rating: keep the pre-existing aggregate (seed data) as weight-1 ratings
        const [rows] = await tx
          .select({ n: sql<number>`count(*)::int` })
          .from(comments)
          .where(and(eq(comments.promptId, p.id), eq(comments.kind, 'rating')));
        baseCount = Math.max(0, locked!.ratingCount - (rows?.n ?? 0));
        baseSum = Math.round(baseCount * Number(locked!.ratingAvg) * 100) / 100;
      }

      const [existing] = await tx
        .select({ id: comments.id })
        .from(comments)
        .where(and(eq(comments.promptId, p.id), eq(comments.userId, userId), eq(comments.kind, 'rating')));
      if (existing) {
        await tx.update(comments).set({ stars, weight }).where(eq(comments.id, existing.id));
      } else {
        await tx.insert(comments).values({ promptId: p.id, userId, kind: 'rating', stars, weight, status: 'visible' });
      }

      const ratings = await tx
        .select({ stars: comments.stars, weight: comments.weight })
        .from(comments)
        .where(and(eq(comments.promptId, p.id), eq(comments.kind, 'rating'), ne(comments.status, 'hidden'), ne(comments.status, 'rejected')));
      const agg = bayesianRating(
        ratings.map((r) => ({ stars: r.stars ?? 0, weight: Number(r.weight ?? 0) })),
        { count: baseCount, sum: Number(baseSum) },
      );
      await tx
        .update(prompts)
        .set({ ratingAvg: agg.avg, ratingCount: agg.count, ratingBaseCount: baseCount, ratingBaseSum: Number(baseSum) })
        .where(eq(prompts.id, p.id));
      return { myRating: stars, ratingAvg: agg.avg, ratingCount: agg.count };
    });
  }

  // ---------------------------------------------------------------- reports

  async reportPrompt(idOrSlug: string, userId: string, reason: string, details?: string) {
    const p = await this.promptsSvc.load(idOrSlug, userId);
    if (p.authorId === userId) throw AppError.badRequest('OWN_TARGET', 'Cannot report your own prompt');
    const { total, trusted } = await this.addReport('prompt', p.id, userId, reason, details);
    let hidden = false;
    if (total >= AUTO_HIDE_REPORTS && trusted < AUTO_HIDE_REPORTS && p.status === 'published') {
      // many reports but from new/inactive accounts: flag for a moderator, keep the prompt up
      await this.db.update(prompts).set({ statusReason: 'REPORTS_REVIEW' }).where(and(eq(prompts.id, p.id), eq(prompts.status, 'published')));
    }
    if (trusted >= AUTO_HIDE_REPORTS && p.status === 'published') {
      const upd = await this.db
        .update(prompts)
        .set({ status: 'hidden', statusReason: 'REPORTS' })
        .where(and(eq(prompts.id, p.id), eq(prompts.status, 'published')))
        .returning({ id: prompts.id });
      hidden = upd.length > 0;
      if (hidden && p.authorId) {
        await this.notifications
          .notify(p.authorId, {
            type: 'system',
            title: 'Promptingiz vaqtincha yashirildi',
            body: `“${p.title}” bo'yicha bir nechta shikoyat tushdi. Moderator tekshiradi.`,
            link: `/prompts/${p.id}`,
          })
          .catch(() => undefined);
      }
    }
    return { reported: true, hidden: hidden || p.status === 'hidden' };
  }

  async reportComment(commentId: string, userId: string, reason: string, details?: string) {
    const [c] = await this.db.select({ id: comments.id, userId: comments.userId, status: comments.status }).from(comments).where(eq(comments.id, commentId));
    if (!c || c.status === 'rejected') throw AppError.notFound('COMMENT_NOT_FOUND', 'Comment not found');
    if (c.userId === userId) throw AppError.badRequest('OWN_TARGET', 'Cannot report your own comment');
    const { trusted } = await this.addReport('comment', c.id, userId, reason, details);
    let hidden = c.status === 'hidden';
    if (trusted >= AUTO_HIDE_REPORTS && !hidden) {
      const upd = await this.db
        .update(comments)
        .set({ status: 'hidden', statusReason: 'REPORTS' })
        .where(and(eq(comments.id, c.id), inArray(comments.status, ['visible', 'pending'])))
        .returning({ id: comments.id });
      hidden = upd.length > 0;
    }
    return { reported: true, hidden };
  }

  /**
   * Inserts (idempotent per reporter); returns distinct non-dismissed reporters (`total`) and how many
   * of them are trusted (account >= 7 days old and has prior activity: a comment or a video project).
   */
  private async addReport(
    targetType: 'prompt' | 'comment',
    targetId: string,
    reporterId: string,
    reason: string,
    details?: string,
  ): Promise<{ total: number; trusted: number }> {
    await this.db.insert(reports).values({ targetType, targetId, reporterId, reason, details: details ?? null }).onConflictDoNothing();
    const cutoff = new Date(Date.now() - TRUSTED_REPORTER_AGE_DAYS * 86400_000);
    const [r] = await this.db
      .select({
        total: sql<number>`count(distinct ${reports.reporterId})::int`,
        trusted: sql<number>`count(distinct ${reports.reporterId}) filter (where ${users.createdAt} <= ${cutoff} and (exists (select 1 from ${comments} c where c.user_id = ${reports.reporterId}) or exists (select 1 from ${videoProjects} v where v.user_id = ${reports.reporterId})))::int`,
      })
      .from(reports)
      .innerJoin(users, eq(users.id, reports.reporterId))
      .where(and(eq(reports.targetType, targetType), eq(reports.targetId, targetId), ne(reports.status, 'dismissed')));
    return { total: r?.total ?? 0, trusted: r?.trusted ?? 0 };
  }
}
