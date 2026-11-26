import { Inject, Injectable } from '@nestjs/common';
import { and, asc, desc, eq, ilike, or, sql } from 'drizzle-orm';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { creatorProfiles, prompts, searchQueries, templates, users } from '../db/schema';
import type { HomeTemplateDTO } from './home.service';
import { likePattern, normalizeQuery, popularity, selectPromptCards, type PromptCardDTO } from './prompt-cards';

export interface CreatorHitDTO {
  id: string;
  displayName: string;
  handle: string | null;
  avatarUrl: string | null;
  bio: string | null;
  promptsCount: number;
}

export interface Section<T> {
  total: number;
  items: T[];
}

export interface SearchDTO {
  q: string;
  prompts: Section<PromptCardDTO>;
  templates: Section<HomeTemplateDTO>;
  creators: Section<CreatorHitDTO>;
  /** the user's last 10 distinct queries, newest first (empty for guests) */
  recent: string[];
  /** most searched (distinct users, 30 days), topped up with curated defaults */
  popular: string[];
}

export const RECENT_LIMIT = 10;
const POPULAR_LIMIT = 8;
const SECTION_LIMIT = 10;
/** curated fallbacks while there is little search history (seeded topics) */
export const DEFAULT_POPULAR = ['tort', "navro'z", 'kafe reels', "do'kon ochilishi", "tug'ilgan kun", 'instagram bio', 'asal', 'aksiya'];

@Injectable()
export class SearchService {
  constructor(@Inject(DB) private readonly db: Db) {}

  async search(userId: string | undefined, rawQ: string): Promise<SearchDTO> {
    const q = rawQ.trim().replace(/\s+/g, ' ');
    if (userId && q) await this.remember(userId, q);
    const [sections, recent, popular] = await Promise.all([
      q ? this.sections(q) : Promise.resolve(null),
      userId ? this.recent(userId) : Promise.resolve([]),
      this.popular(),
    ]);
    const empty = { total: 0, items: [] };
    return {
      q,
      prompts: sections?.prompts ?? empty,
      templates: sections?.templates ?? empty,
      creators: sections?.creators ?? empty,
      recent,
      popular,
    };
  }

  private async sections(q: string) {
    const pat = likePattern(q);
    const promptWhere = or(
      ilike(prompts.title, pat),
      ilike(prompts.description, pat),
      ilike(prompts.niche, pat),
      sql`array_to_string(${prompts.tags}, ' ') ilike ${pat}`,
    )!;
    const templateWhere = and(
      eq(templates.active, true),
      or(ilike(templates.name, pat), ilike(templates.category, pat), ilike(templates.description, pat)),
    );
    const creatorWhere = and(
      eq(creatorProfiles.status, 'active'),
      or(ilike(creatorProfiles.displayName, pat), ilike(creatorProfiles.handle, pat), ilike(creatorProfiles.bio, pat)),
    );
    const titleFirst = sql`case when ${prompts.title} ilike ${pat} then 0 else 1 end`;

    const publishedCount = sql<number>`(select count(*) from prompts p where p.author_id = "creator_profiles"."user_id" and p.status = 'published')::int`;

    const [promptItems, [pc], templateItems, [tc], creatorItems, [cc]] = await Promise.all([
      selectPromptCards(this.db, { where: promptWhere, orderBy: [asc(titleFirst), desc(popularity)], limit: SECTION_LIMIT }),
      this.db.select({ n: sql<number>`count(*)::int` }).from(prompts).where(and(eq(prompts.status, 'published'), promptWhere)),
      this.db
        .select({
          id: templates.id,
          slug: templates.slug,
          name: templates.name,
          category: templates.category,
          kind: templates.kind,
          previewUrl: templates.previewUrl,
          pricePer30s: templates.pricePer30s,
        })
        .from(templates)
        .where(templateWhere)
        .orderBy(asc(templates.sort), asc(templates.id))
        .limit(SECTION_LIMIT),
      this.db.select({ n: sql<number>`count(*)::int` }).from(templates).where(templateWhere),
      this.db
        .select({
          id: creatorProfiles.userId,
          displayName: creatorProfiles.displayName,
          handle: creatorProfiles.handle,
          avatarUrl: users.avatarUrl,
          bio: creatorProfiles.bio,
          promptsCount: publishedCount,
        })
        .from(creatorProfiles)
        .innerJoin(users, eq(users.id, creatorProfiles.userId))
        .where(creatorWhere)
        .orderBy(desc(publishedCount), asc(creatorProfiles.displayName))
        .limit(SECTION_LIMIT),
      this.db.select({ n: sql<number>`count(*)::int` }).from(creatorProfiles).where(creatorWhere),
    ]);

    return {
      prompts: { total: Number(pc?.n ?? 0), items: promptItems },
      templates: { total: Number(tc?.n ?? 0), items: templateItems },
      creators: {
        total: Number(cc?.n ?? 0),
        items: creatorItems.map((c) => ({ ...c, promptsCount: Number(c.promptsCount) })),
      },
    };
  }

  /** Upsert (user, normalized query) and trim history to the newest RECENT_LIMIT. */
  private async remember(userId: string, q: string): Promise<void> {
    const query = q.slice(0, 100);
    const norm = normalizeQuery(query);
    await this.db.transaction(async (tx) => {
      await tx
        .insert(searchQueries)
        .values({ userId, query, queryNorm: norm })
        .onConflictDoUpdate({
          target: [searchQueries.userId, searchQueries.queryNorm],
          set: { query, lastAt: sql`now()` },
        });
      await tx.execute(sql`
        delete from search_queries where user_id = ${userId} and id not in (
          select id from search_queries where user_id = ${userId} order by last_at desc, id desc limit ${RECENT_LIMIT}
        )`);
    });
  }

  async recent(userId: string): Promise<string[]> {
    const rows = await this.db
      .select({ query: searchQueries.query })
      .from(searchQueries)
      .where(eq(searchQueries.userId, userId))
      .orderBy(desc(searchQueries.lastAt), desc(searchQueries.id))
      .limit(RECENT_LIMIT);
    return rows.map((r) => r.query);
  }

  async clearRecent(userId: string): Promise<void> {
    await this.db.delete(searchQueries).where(eq(searchQueries.userId, userId));
  }

  async popular(): Promise<string[]> {
    const rows = await this.db
      .select({ q: searchQueries.queryNorm, n: sql<number>`count(distinct ${searchQueries.userId})::int` })
      .from(searchQueries)
      .where(sql`${searchQueries.lastAt} >= now() - interval '30 days'`)
      .groupBy(searchQueries.queryNorm)
      .orderBy(desc(sql`count(distinct ${searchQueries.userId})`), asc(searchQueries.queryNorm))
      .limit(POPULAR_LIMIT);
    const out = rows.filter((r) => Number(r.n) >= 2).map((r) => r.q);
    for (const d of DEFAULT_POPULAR) {
      if (out.length >= POPULAR_LIMIT) break;
      if (!out.includes(d)) out.push(d);
    }
    return out;
  }
}
