import { Inject, Injectable } from '@nestjs/common';
import { and, arrayOverlaps, asc, desc, eq, inArray, notInArray, sql } from 'drizzle-orm';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { prompts, templates, users } from '../db/schema';
import { popularity, selectPromptCards, type PromptCardDTO } from './prompt-cards';

export interface HomeTemplateDTO {
  id: string;
  slug: string;
  name: string;
  category: string;
  kind: 'template' | 'ai_video';
  previewUrl: string | null;
  pricePer30s: number;
}

/**
 * Seasonal collection. `key` picks the localized title/subtitle on the web
 * (`home.seasonal.<key>.title|subtitle`); `query` is what "To'plamni ochish" opens on /prompts.
 */
export interface SeasonalDTO {
  key: string;
  coverUrl: string | null;
  count: number;
  query: { q?: string; niche?: string };
  items: PromptCardDTO[];
}

export interface HomeDTO {
  /** first name for "Salom, {name}"; null for guests / users without a name */
  greetingName: string | null;
  /** true when forYou is based on the user's niches (else popular) */
  personalized: boolean;
  forYou: PromptCardDTO[];
  trending: (PromptCardDTO & { weeklyUses: number })[];
  newTemplates: HomeTemplateDTO[];
  seasonal: SeasonalDTO | null;
}

interface Season {
  key: string;
  /** inclusive [month, day] window; may wrap the year end */
  from: [number, number];
  to: [number, number];
  tag?: string;
  niche?: string;
}

/** Tag-based collections over seeded data, checked in order; the last one is the fallback. */
export const SEASONS: Season[] = [
  { key: 'navruz', from: [2, 20], to: [3, 31], tag: "navro'z" },
  { key: 'newYear', from: [12, 1], to: [1, 10], tag: 'yangi yil' },
  { key: 'wedding', from: [8, 15], to: [10, 31], tag: "to'y" },
  { key: 'holiday', from: [1, 1], to: [12, 31], niche: 'holiday' },
];

export function seasonsFor(date: Date): Season[] {
  const md = (date.getUTCMonth() + 1) * 100 + date.getUTCDate();
  return SEASONS.filter((s) => {
    const a = s.from[0] * 100 + s.from[1];
    const b = s.to[0] * 100 + s.to[1];
    return a <= b ? md >= a && md <= b : md >= a || md <= b;
  });
}

const FOR_YOU = 10;
const TRENDING = 5;
const TEMPLATES = 8;
const SEASONAL = 6;

@Injectable()
export class HomeService {
  constructor(@Inject(DB) private readonly db: Db) {}

  async home(userId: string | undefined, now = new Date()): Promise<HomeDTO> {
    const user = userId
      ? (await this.db.select({ displayName: users.displayName, niches: users.niches }).from(users).where(eq(users.id, userId)))[0]
      : undefined;
    const niches = user?.niches ?? [];

    const [forYou, trending, newTemplates, seasonal] = await Promise.all([
      this.forYou(niches),
      this.trending(now),
      this.newTemplates(),
      this.seasonal(now),
    ]);
    return {
      greetingName: user?.displayName?.trim().split(/\s+/)[0] || null,
      personalized: forYou.personalized,
      forYou: forYou.items,
      trending,
      newTemplates,
      seasonal,
    };
  }

  /** Prompts in the user's niches (featured, then popular), topped up with popular ones. */
  private async forYou(niches: string[]): Promise<{ personalized: boolean; items: PromptCardDTO[] }> {
    const order = [desc(prompts.featured), desc(popularity), desc(prompts.ratingAvg)];
    let items: PromptCardDTO[] = [];
    if (niches.length > 0) {
      items = await selectPromptCards(this.db, { where: inArray(prompts.niche, niches), orderBy: order, limit: FOR_YOU });
    }
    const personalized = items.length > 0;
    if (items.length < FOR_YOU) {
      const seen = items.map((i) => i.id);
      const more = await selectPromptCards(this.db, {
        where: seen.length ? notInArray(prompts.id, seen) : undefined,
        orderBy: order,
        limit: FOR_YOU - items.length,
      });
      items = [...items, ...more];
    }
    return { personalized, items };
  }

  /**
   * Weekly uses = copies + purchases + studio projects started from the prompt in the last 7 days.
   * Ties (e.g. a fresh DB) fall back to all-time popularity.
   */
  private async trending(now: Date): Promise<(PromptCardDTO & { weeklyUses: number })[]> {
    const since = new Date(now.getTime() - 7 * 24 * 3600 * 1000).toISOString();
    const weekly = sql<number>`(
      (select count(*) from prompt_copies c where c.prompt_id = "prompts"."id" and c.created_at >= ${since}::timestamptz)
      + (select count(*) from prompt_purchases pu where pu.prompt_id = "prompts"."id" and pu.created_at >= ${since}::timestamptz)
      + (select count(*) from video_projects vp where vp.prompt_id = "prompts"."id" and vp.created_at >= ${since}::timestamptz)
    )::int`;
    const items = await selectPromptCards(this.db, { orderBy: [desc(weekly), desc(popularity)], limit: TRENDING });
    if (items.length === 0) return [];
    const counts = await this.db
      .select({ id: prompts.id, weekly })
      .from(prompts)
      .where(inArray(prompts.id, items.map((i) => i.id)));
    const byId = new Map(counts.map((c) => [c.id, Number(c.weekly)]));
    return items.map((i) => ({ ...i, weeklyUses: byId.get(i.id) ?? 0 }));
  }

  private async newTemplates(): Promise<HomeTemplateDTO[]> {
    return this.db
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
      .where(eq(templates.active, true))
      .orderBy(desc(templates.createdAt), asc(templates.sort))
      .limit(TEMPLATES);
  }

  /** First in-season collection that has published prompts. */
  private async seasonal(now: Date): Promise<SeasonalDTO | null> {
    for (const s of seasonsFor(now)) {
      const where = s.tag ? arrayOverlaps(prompts.tags, [s.tag]) : eq(prompts.niche, s.niche!);
      const [{ n } = { n: 0 }] = await this.db
        .select({ n: sql<number>`count(*)::int` })
        .from(prompts)
        .where(and(eq(prompts.status, 'published'), where));
      if (!n) continue;
      const items = await selectPromptCards(this.db, {
        where,
        orderBy: [desc(prompts.featured), desc(popularity)],
        limit: SEASONAL,
      });
      return {
        key: s.key,
        coverUrl: items[0]?.coverUrl ?? null,
        count: Number(n),
        query: s.tag ? { q: s.tag } : { niche: s.niche },
        items,
      };
    }
    return null;
  }
}
