import { and, eq, sql, type SQL } from 'drizzle-orm';
import type { Db } from '../db/client';
import { creatorProfiles, prompts, users } from '../db/schema';

/** Shared card shape (wave-2 brief contract, same as `GET /prompts` items). */
export interface PromptCardDTO {
  id: string;
  slug: string | null;
  title: string;
  coverUrl: string | null;
  /** media type of the first proof (cover), or null without proofs */
  proofType: 'image' | 'video' | null;
  kind: 'free' | 'open_paid' | 'closed_recipe';
  priceCredits: number;
  /** has at least one result generated in Promtis */
  isProven: boolean;
  ratingAvg: number;
  ratingCount: number;
  usesCount: number;
  author: { id: string; displayName: string | null; avatarUrl: string | null } | null;
  /** free prompts only — paid prompt text never leaves the API here */
  bodyPreview: string | null;
}

const PREVIEW_CHARS = 120;

/** popularity score used for "popular" ordering and tie-breaks */
export const popularity = sql`(${prompts.usesCount} + ${prompts.copiesCount} + ${prompts.salesCount})`;

export const isPublished = eq(prompts.status, 'published');

/**
 * Read-only card query over the prompts tables. `where` is ANDed with status = published.
 * Order expressions are applied in order; `prompts.id` is the final tie-break for stable pages.
 */
export async function selectPromptCards(
  db: Db,
  opts: { where?: SQL; orderBy: SQL[]; limit: number; offset?: number },
): Promise<PromptCardDTO[]> {
  const rows = await db
    .select({
      id: prompts.id,
      slug: prompts.slug,
      title: prompts.title,
      coverUrl: prompts.coverUrl,
      kind: prompts.kind,
      priceCredits: prompts.priceCredits,
      authorFeeCredits: prompts.authorFeeCredits,
      ratingAvg: prompts.ratingAvg,
      ratingCount: prompts.ratingCount,
      usesCount: prompts.usesCount,
      authorId: users.id,
      authorName: sql<string | null>`coalesce(${creatorProfiles.displayName}, ${users.displayName})`,
      authorAvatar: users.avatarUrl,
      bodyPreview: sql<string | null>`case when ${prompts.kind} = 'free' then left(${prompts.body}, ${sql.raw(String(PREVIEW_CHARS))}) else null end`,
      proofType: sql<string | null>`(select pp.media_type from prompt_proofs pp where pp.prompt_id = "prompts"."id" order by pp.sort, pp.created_at limit 1)`,
      isProven: sql<boolean>`exists(select 1 from prompt_proofs pp where pp.prompt_id = "prompts"."id" and pp.source = 'promtis')`,
    })
    .from(prompts)
    .leftJoin(users, eq(users.id, prompts.authorId))
    .leftJoin(creatorProfiles, eq(creatorProfiles.userId, prompts.authorId))
    .where(and(isPublished, opts.where))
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
    // closed recipes show the author fee as their price tag
    priceCredits: r.kind === 'closed_recipe' ? r.authorFeeCredits : r.priceCredits,
    isProven: Boolean(r.isProven),
    ratingAvg: Number(r.ratingAvg),
    ratingCount: r.ratingCount,
    usesCount: r.usesCount,
    author: r.authorId ? { id: r.authorId, displayName: r.authorName, avatarUrl: r.authorAvatar } : null,
    bodyPreview: r.bodyPreview,
  }));
}

/** `%` and `_` are literal in user queries. */
export function likePattern(q: string): string {
  return `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}

/** lower-case, trimmed, single spaces — the history dedupe key */
export function normalizeQuery(q: string): string {
  return q.trim().replace(/\s+/g, ' ').toLowerCase();
}
