import { Inject, Injectable } from '@nestjs/common';
import { and, asc, count, desc, eq, gt, gte, inArray, lte, ne, or, sql, type SQL } from 'drizzle-orm';
import { AppError } from '../common/errors';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import {
  authIdentities,
  comments,
  creatorProfiles,
  promptCopies,
  promptProofs,
  promptPurchases,
  prompts,
  promptSaves,
  users,
  videoProjects,
  type PromptVariable,
} from '../db/schema';
import { decodeCursor, encodeCursor } from './cursor';
import type { ListQuery, PromptCardDTO } from './prompts.dto';

const PREVIEW_CHARS = 120;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type PromptRow = typeof prompts.$inferSelect;

/** Price shown on the card / charged: closed recipes show the author fee per run. */
export const effectivePrice = sql<number>`(case when ${prompts.kind} = 'closed_recipe' then ${prompts.authorFeeCredits} when ${prompts.kind} = 'open_paid' then ${prompts.priceCredits} else 0 end)`;
const popularity = sql`(${prompts.usesCount} + ${prompts.copiesCount} + ${prompts.salesCount})`;

export function likePattern(q: string): string {
  return `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

export interface ViewerState {
  isAuthor: boolean;
  copied: boolean;
  purchased: boolean;
  /** finished a studio project made from this prompt */
  ran: boolean;
  saved: boolean;
  myRating: number | null;
  accountCreatedAt: Date;
  verified: boolean;
  role: string;
}

@Injectable()
export class PromptsService {
  constructor(@Inject(DB) private readonly db: Db) {}

  // ---------------------------------------------------------------- lookups

  /** Published prompt by id or slug; non-published only for the author and moderators. */
  async load(idOrSlug: string, viewerId?: string): Promise<PromptRow> {
    const where = UUID_RE.test(idOrSlug) ? eq(prompts.id, idOrSlug) : eq(prompts.slug, idOrSlug);
    const [p] = await this.db.select().from(prompts).where(where);
    if (!p) throw AppError.notFound('PROMPT_NOT_FOUND', 'Prompt not found');
    if (p.status !== 'published') {
      if (!viewerId) throw AppError.notFound('PROMPT_NOT_FOUND', 'Prompt not found');
      if (p.authorId !== viewerId) {
        const [u] = await this.db.select({ role: users.role }).from(users).where(eq(users.id, viewerId));
        if (!u || (u.role !== 'admin' && u.role !== 'moderator')) throw AppError.notFound('PROMPT_NOT_FOUND', 'Prompt not found');
      }
    }
    return p;
  }

  async viewerState(userId: string, p: Pick<PromptRow, 'id' | 'authorId'>): Promise<ViewerState> {
    const [r] = await this.db
      .select({
        createdAt: users.createdAt,
        role: users.role,
        copied: sql<boolean>`exists(select 1 from ${promptCopies} where ${promptCopies.userId} = ${userId} and ${promptCopies.promptId} = ${p.id})`,
        purchased: sql<boolean>`exists(select 1 from ${promptPurchases} where ${promptPurchases.userId} = ${userId} and ${promptPurchases.promptId} = ${p.id})`,
        ran: sql<boolean>`exists(select 1 from ${videoProjects} where ${videoProjects.userId} = ${userId} and ${videoProjects.promptId} = ${p.id} and ${videoProjects.status} = 'done')`,
        saved: sql<boolean>`exists(select 1 from ${promptSaves} where ${promptSaves.userId} = ${userId} and ${promptSaves.promptId} = ${p.id})`,
        myRating: sql<number | null>`(select ${comments.stars} from ${comments} where ${comments.userId} = ${userId} and ${comments.promptId} = ${p.id} and ${comments.kind} = 'rating' limit 1)`,
        verified: sql<boolean>`exists(select 1 from ${authIdentities} where ${authIdentities.userId} = ${userId} and ${authIdentities.provider} in ('telegram', 'dev'))`,
      })
      .from(users)
      .where(eq(users.id, userId));
    if (!r) throw AppError.notFound('USER_NOT_FOUND', 'User not found');
    return {
      isAuthor: p.authorId === userId,
      copied: Boolean(r.copied),
      purchased: Boolean(r.purchased),
      ran: Boolean(r.ran),
      saved: Boolean(r.saved),
      myRating: r.myRating === null ? null : Number(r.myRating),
      accountCreatedAt: r.createdAt,
      verified: Boolean(r.verified),
      role: r.role,
    };
  }

  /** May this viewer see the full body? free, purchased, or author. Closed recipes: author only. */
  static canSeeBody(p: Pick<PromptRow, 'kind'>, s: Pick<ViewerState, 'isAuthor' | 'purchased'> | null): boolean {
    if (s?.isAuthor) return true;
    if (p.kind === 'free') return true;
    if (p.kind === 'open_paid') return Boolean(s?.purchased);
    return false;
  }

  // ---------------------------------------------------------------- list

  private filters(q: ListQuery): SQL[] {
    const w: SQL[] = [eq(prompts.status, 'published')];
    if (q.tab === 'free') w.push(eq(prompts.kind, 'free'));
    if (q.tab === 'market') w.push(inArray(prompts.kind, ['open_paid', 'closed_recipe']));
    if (q.type?.length) w.push(inArray(prompts.type, q.type));
    if (q.niche) w.push(eq(prompts.niche, q.niche));
    if (q.authorId) w.push(eq(prompts.authorId, q.authorId));
    if (q.model) {
      w.push(sql`exists(select 1 from unnest(${prompts.models}) as m(name) where lower(m.name) like lower(${likePattern(q.model).slice(1)}))`);
    }
    if (q.q) {
      const pat = likePattern(q.q);
      w.push(
        or(
          sql`${prompts.title} ilike ${pat}`,
          sql`${prompts.description} ilike ${pat}`,
          sql`array_to_string(${prompts.tags}, ' ') ilike ${pat}`,
          sql`array_to_string(${prompts.models}, ' ') ilike ${pat}`,
        )!,
      );
    }
    if (q.price === 'free') w.push(sql`${effectivePrice} = 0`);
    if (q.price === '1-20') w.push(and(gte(effectivePrice, 1), lte(effectivePrice, 20))!);
    if (q.price === '20-100') w.push(and(gt(effectivePrice, 20), lte(effectivePrice, 100))!);
    if (q.price === '100+') w.push(gt(effectivePrice, 100));
    if (q.rating !== undefined && q.rating > 0) w.push(gte(prompts.ratingAvg, q.rating));
    if (q.inPromtis) w.push(or(eq(prompts.kind, 'closed_recipe'), eq(prompts.type, 'video'))!);
    if (q.proven) w.push(sql`exists(select 1 from ${promptProofs} where ${promptProofs.promptId} = ${prompts.id} and ${promptProofs.source} = 'promtis')`);
    return w;
  }

  private order(sort: ListQuery['sort']): SQL[] {
    switch (sort) {
      case 'new':
        return [sql`${prompts.publishedAt} desc nulls last`, desc(prompts.createdAt)];
      case 'rating':
        return [desc(prompts.ratingAvg), desc(prompts.ratingCount)];
      case 'sales':
        return [desc(prompts.salesCount), sql`${popularity} desc`];
      case 'cheap':
        return [asc(effectivePrice), sql`${popularity} desc`];
      default:
        return [sql`${popularity} desc`, desc(prompts.ratingAvg)];
    }
  }

  async list(q: ListQuery, viewerId?: string): Promise<{ items: PromptCardDTO[]; nextCursor: string | null; total: number }> {
    const where = and(...this.filters(q));
    const offset = decodeCursor(q.cursor);
    const [items, [totalRow]] = await Promise.all([
      this.cards({ where, orderBy: this.order(q.sort), limit: q.limit + 1, offset, viewerId }),
      this.db.select({ n: count() }).from(prompts).where(where),
    ]);
    const hasMore = items.length > q.limit;
    return {
      items: items.slice(0, q.limit),
      nextCursor: hasMore ? encodeCursor(offset + q.limit) : null,
      total: totalRow?.n ?? 0,
    };
  }

  /** Card rows for any filter (used by list, saved, similar, author). */
  async cards(opts: { where?: SQL; orderBy: SQL[]; limit: number; offset?: number; viewerId?: string }): Promise<PromptCardDTO[]> {
    const viewer = opts.viewerId;
    const rows = await this.db
      .select({
        id: prompts.id,
        slug: prompts.slug,
        title: prompts.title,
        coverUrl: prompts.coverUrl,
        kind: prompts.kind,
        type: prompts.type,
        models: prompts.models,
        niche: prompts.niche,
        price: effectivePrice,
        ratingAvg: prompts.ratingAvg,
        ratingCount: prompts.ratingCount,
        usesCount: prompts.usesCount,
        copiesCount: prompts.copiesCount,
        authorId: users.id,
        authorName: sql<string | null>`coalesce(${creatorProfiles.displayName}, ${users.displayName})`,
        authorAvatar: users.avatarUrl,
        bodyPreview: sql<string | null>`case when ${prompts.kind} = 'free' then left(${prompts.body}, ${sql.raw(String(PREVIEW_CHARS))}) else null end`,
        proofType: sql<string | null>`(select pp.media_type from ${promptProofs} pp where pp.prompt_id = ${prompts.id} order by pp.sort, pp.created_at limit 1)`,
        isProven: sql<boolean>`exists(select 1 from ${promptProofs} pp where pp.prompt_id = ${prompts.id} and pp.source = 'promtis')`,
        saved: viewer
          ? sql<boolean>`exists(select 1 from ${promptSaves} where ${promptSaves.promptId} = ${prompts.id} and ${promptSaves.userId} = ${viewer})`
          : sql<boolean>`false`,
      })
      .from(prompts)
      .leftJoin(users, eq(users.id, prompts.authorId))
      .leftJoin(creatorProfiles, eq(creatorProfiles.userId, prompts.authorId))
      .where(opts.where)
      .orderBy(...opts.orderBy, prompts.id)
      .limit(opts.limit)
      .offset(opts.offset ?? 0);

    return rows.map((r) => ({
      id: r.id,
      slug: r.slug,
      title: r.title,
      coverUrl: r.coverUrl,
      proofType: r.proofType === 'image' || r.proofType === 'video' ? r.proofType : null,
      kind: r.kind,
      priceCredits: Number(r.price),
      isProven: Boolean(r.isProven),
      ratingAvg: Number(r.ratingAvg),
      ratingCount: r.ratingCount,
      usesCount: r.usesCount,
      author: r.authorId ? { id: r.authorId, displayName: r.authorName, avatarUrl: r.authorAvatar } : null,
      bodyPreview: r.bodyPreview,
      type: r.type,
      models: r.models,
      niche: r.niche,
      copiesCount: r.copiesCount,
      ...(viewer ? { saved: Boolean(r.saved) } : {}),
    }));
  }

  /** Models / niches present in published prompts (for the filter sheet). */
  async facets(): Promise<{ models: string[]; niches: string[]; types: string[] }> {
    const rows = await this.db
      .select({ models: prompts.models, niche: prompts.niche, type: prompts.type })
      .from(prompts)
      .where(eq(prompts.status, 'published'));
    const models = new Map<string, number>();
    const niches = new Map<string, number>();
    const types = new Set<string>();
    for (const r of rows) {
      // "Kling 1.5" and "Kling" collapse into the family name the filter matches by prefix
      for (const m of r.models) {
        const fam = m.split(/\s+/)[0]!;
        models.set(fam, (models.get(fam) ?? 0) + 1);
      }
      if (r.niche) niches.set(r.niche, (niches.get(r.niche) ?? 0) + 1);
      types.add(r.type);
    }
    const byCount = (m: Map<string, number>) => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k]) => k);
    return { models: byCount(models), niches: byCount(niches), types: [...types] };
  }

  // ---------------------------------------------------------------- detail

  async detail(idOrSlug: string, viewerId?: string) {
    const p = await this.load(idOrSlug, viewerId);
    const state = viewerId ? await this.viewerState(viewerId, p) : null;

    const [proofs, authorRow, stats, results] = await Promise.all([
      this.db
        .select({ id: promptProofs.id, mediaUrl: promptProofs.mediaUrl, mediaType: promptProofs.mediaType, source: promptProofs.source })
        .from(promptProofs)
        .where(eq(promptProofs.promptId, p.id))
        .orderBy(asc(promptProofs.sort), asc(promptProofs.createdAt)),
      p.authorId
        ? this.db
            .select({
              id: users.id,
              displayName: sql<string | null>`coalesce(${creatorProfiles.displayName}, ${users.displayName})`,
              avatarUrl: users.avatarUrl,
              handle: creatorProfiles.handle,
              bio: creatorProfiles.bio,
              promptsCount: sql<number>`(select count(*)::int from ${prompts} where ${prompts.authorId} = ${users.id} and ${prompts.status} = 'published')`,
            })
            .from(users)
            .leftJoin(creatorProfiles, eq(creatorProfiles.userId, users.id))
            .where(eq(users.id, p.authorId))
            .then((r) => r[0])
        : Promise.resolve(undefined),
      this.db
        .select({
          comments: sql<number>`count(*) filter (where ${comments.kind} in ('comment', 'variant') and ${comments.parentId} is null)::int`,
          results: sql<number>`count(*) filter (where ${comments.kind} = 'result')::int`,
        })
        .from(comments)
        .where(and(eq(comments.promptId, p.id), eq(comments.status, 'visible')))
        .then((r) => r[0]),
      this.db
        .select({ id: comments.id, mediaUrl: comments.mediaUrl, mediaFromPromtis: comments.mediaFromPromtis })
        .from(comments)
        .where(and(eq(comments.promptId, p.id), eq(comments.kind, 'result'), eq(comments.status, 'visible'), sql`${comments.mediaUrl} is not null`))
        .orderBy(desc(comments.createdAt))
        .limit(10),
    ]);

    // view counter: best effort, never blocks the page
    void this.db
      .update(prompts)
      .set({ viewsCount: sql`${prompts.viewsCount} + 1` })
      .where(eq(prompts.id, p.id))
      .catch(() => undefined);

    const showBody = PromptsService.canSeeBody(p, state);
    const isProven = proofs.some((x) => x.source === 'promtis') || results.some((r) => r.mediaFromPromtis);
    const variables: PromptVariable[] = p.variables ?? [];
    return {
      id: p.id,
      slug: p.slug,
      title: p.title,
      description: p.description,
      kind: p.kind,
      type: p.type,
      models: p.models,
      niche: p.niche,
      tags: p.tags,
      language: p.language,
      status: p.status,
      priceCredits: p.kind === 'open_paid' ? p.priceCredits : 0,
      authorFeeCredits: p.kind === 'closed_recipe' ? p.authorFeeCredits : 0,
      coverUrl: p.coverUrl,
      isProven,
      variables,
      /** full text — only when free, purchased or own prompt */
      body: showBody ? p.body : null,
      bodyLocked: !showBody,
      proofs,
      userResults: results.map((r) => ({ id: r.id, mediaUrl: r.mediaUrl!, fromPromtis: r.mediaFromPromtis })),
      stats: {
        ratingAvg: Number(p.ratingAvg),
        ratingCount: p.ratingCount,
        usesCount: p.usesCount,
        copiesCount: p.copiesCount,
        salesCount: p.salesCount,
        viewsCount: p.viewsCount,
        commentsCount: stats?.comments ?? 0,
        resultsCount: stats?.results ?? 0,
      },
      author: authorRow
        ? { ...authorRow, promptsCount: Number(authorRow.promptsCount) }
        : null,
      me: state
        ? {
            isAuthor: state.isAuthor,
            copied: state.copied,
            purchased: state.purchased,
            ran: state.ran,
            saved: state.saved,
            myRating: state.myRating,
            canRate: !state.isAuthor && (state.copied || state.purchased || state.ran),
            canAddResult: !state.isAuthor && (p.kind === 'free' ? state.copied || state.ran : state.purchased || state.ran),
            canComment: state.verified || Date.now() - state.accountCreatedAt.getTime() >= 24 * 3600_000,
          }
        : null,
      publishedAt: p.publishedAt ? p.publishedAt.toISOString() : null,
    };
  }

  // ---------------------------------------------------------------- copy / save

  async copy(idOrSlug: string, userId: string): Promise<{ body: string; copiesCount: number }> {
    const p = await this.load(idOrSlug, userId);
    if (p.kind === 'closed_recipe' && p.authorId !== userId) throw AppError.forbidden('PROMPT_CLOSED', 'Closed recipes run only inside Promtis');
    const state = await this.viewerState(userId, p);
    if (!PromptsService.canSeeBody(p, state)) throw new AppError(402, 'PROMPT_LOCKED', 'Buy the prompt to copy it');
    return this.db.transaction(async (tx) => {
      await tx.insert(promptCopies).values({ userId, promptId: p.id });
      // the counter counts people, not clicks
      const [row] = state.copied
        ? await tx.select({ copiesCount: prompts.copiesCount }).from(prompts).where(eq(prompts.id, p.id))
        : await tx
            .update(prompts)
            .set({ copiesCount: sql`${prompts.copiesCount} + 1` })
            .where(eq(prompts.id, p.id))
            .returning({ copiesCount: prompts.copiesCount });
      return { body: p.body, copiesCount: row!.copiesCount };
    });
  }

  async save(idOrSlug: string, userId: string, on: boolean): Promise<{ saved: boolean }> {
    const p = await this.load(idOrSlug, userId);
    if (on) await this.db.insert(promptSaves).values({ userId, promptId: p.id }).onConflictDoNothing();
    else await this.db.delete(promptSaves).where(and(eq(promptSaves.userId, userId), eq(promptSaves.promptId, p.id)));
    return { saved: on };
  }

  async savedList(userId: string, limit: number, cursor?: string) {
    const offset = decodeCursor(cursor);
    const items = await this.cards({
      where: and(eq(prompts.status, 'published'), sql`exists(select 1 from ${promptSaves} where ${promptSaves.promptId} = ${prompts.id} and ${promptSaves.userId} = ${userId})`),
      orderBy: [sql`(select max(${promptSaves.createdAt}) from ${promptSaves} where ${promptSaves.promptId} = ${prompts.id} and ${promptSaves.userId} = ${userId}) desc`],
      limit: limit + 1,
      offset,
      viewerId: userId,
    });
    return { items: items.slice(0, limit), nextCursor: items.length > limit ? encodeCursor(offset + limit) : null };
  }

  async purchasedList(userId: string, limit: number, cursor?: string) {
    const offset = decodeCursor(cursor);
    const items = await this.cards({
      where: sql`exists(select 1 from ${promptPurchases} where ${promptPurchases.promptId} = ${prompts.id} and ${promptPurchases.userId} = ${userId})`,
      orderBy: [sql`(select max(${promptPurchases.createdAt}) from ${promptPurchases} where ${promptPurchases.promptId} = ${prompts.id} and ${promptPurchases.userId} = ${userId}) desc`],
      limit: limit + 1,
      offset,
      viewerId: userId,
    });
    return { items: items.slice(0, limit), nextCursor: items.length > limit ? encodeCursor(offset + limit) : null };
  }

  // ---------------------------------------------------------------- related

  async similar(idOrSlug: string, limit: number, viewerId?: string) {
    const p = await this.load(idOrSlug, viewerId);
    const sameNiche = p.niche ? sql`(${prompts.niche} = ${p.niche})::int` : sql`0`;
    const items = await this.cards({
      where: and(eq(prompts.status, 'published'), ne(prompts.id, p.id), or(p.niche ? eq(prompts.niche, p.niche) : undefined, eq(prompts.type, p.type))),
      orderBy: [sql`(${sameNiche} * 2 + (${prompts.type} = ${p.type})::int) desc`, sql`${popularity} desc`],
      limit,
      viewerId,
    });
    return { items };
  }

  async authorPrompts(idOrSlug: string, limit: number, viewerId?: string) {
    const p = await this.load(idOrSlug, viewerId);
    if (!p.authorId) return { items: [] };
    const items = await this.cards({
      where: and(eq(prompts.status, 'published'), eq(prompts.authorId, p.authorId), ne(prompts.id, p.id)),
      orderBy: [sql`${popularity} desc`],
      limit,
      viewerId,
    });
    return { items };
  }
}
