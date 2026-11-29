import { Inject, Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { STAR_USD, TASHKENT_OFFSET_MS, TASHKENT_TZ, UZS_PER_USD } from './admin.constants';

export type MetricsRange = 'today' | '7d' | '30d';
const DAYS: Record<MetricsRange, number> = { today: 1, '7d': 7, '30d': 30 };

const dayKey = (ms: number) => new Date(ms + TASHKENT_OFFSET_MS).toISOString().slice(0, 10);

/** Dashboard numbers. Day boundaries are Asia/Tashkent midnights (fixed UTC+5). */
@Injectable()
export class AdminMetricsService {
  constructor(@Inject(DB) private readonly db: Db) {}

  async metrics(range: MetricsRange, now = new Date()) {
    const n = DAYS[range];
    const todayKey = dayKey(now.getTime());
    const todayStartUtc = Date.parse(`${todayKey}T00:00:00Z`) - TASHKENT_OFFSET_MS;
    const since = new Date(todayStartUtc - (n - 1) * 86_400_000);
    const keys: string[] = [];
    for (let i = n - 1; i >= 0; i--) keys.push(dayKey(todayStartUtc - i * 86_400_000));
    const day = (col: string) => sql.raw(`to_char(${col} at time zone '${TASHKENT_TZ}', 'YYYY-MM-DD')`);

    const rows = async <T>(q: ReturnType<typeof sql>) => (await this.db.execute(q) as unknown as { rows: T[] }).rows;

    const [newUsers, active, videos, pay, cost] = await Promise.all([
      rows<{ d: string; c: number }>(sql`select ${day('created_at')} d, count(*)::int c from users where created_at >= ${since} group by 1`),
      rows<{ d: string; c: number }>(sql`select d, count(distinct u)::int c from (
          select ${day('created_at')} d, user_id u from video_projects where created_at >= ${since}
          union all select ${day('created_at')}, user_id from ledger_entries where created_at >= ${since}
          union all select ${day('created_at')}, user_id from ai_calls where created_at >= ${since} and user_id is not null
        ) x group by d`),
      rows<{ d: string; done: number; failed: number }>(sql`select ${day('created_at')} d,
          count(*) filter (where status = 'done')::int done, count(*) filter (where status = 'failed')::int failed
          from video_projects where created_at >= ${since} group by 1`),
      rows<{ d: string; uzs: number; stars: number; credits: number }>(sql`select ${day('paid_at')} d,
          coalesce(sum(amount) filter (where currency = 'UZS'), 0)::int uzs,
          coalesce(sum(amount) filter (where currency = 'XTR'), 0)::int stars,
          coalesce(sum(credits + bonus_credits), 0)::int credits
          from payments where status = 'paid' and provider <> 'test' and paid_at >= ${since} group by 1`),
      rows<{ d: string; c: number }>(sql`select ${day('created_at')} d, coalesce(sum(cost_usd), 0)::float8 c from ai_calls where created_at >= ${since} group by 1`),
    ]);

    const by = <T extends { d: string }>(a: T[]) => new Map(a.map((r) => [r.d, r]));
    const mu = by(newUsers), ma = by(active), mv = by(videos), mp = by(pay), mc = by(cost);
    const series = keys.map((date) => ({
      date,
      newUsers: mu.get(date)?.c ?? 0,
      activeUsers: ma.get(date)?.c ?? 0,
      videosDone: mv.get(date)?.done ?? 0,
      videosFailed: mv.get(date)?.failed ?? 0,
      revenueUzs: mp.get(date)?.uzs ?? 0,
      revenueStars: mp.get(date)?.stars ?? 0,
      aiCostUsd: Math.round((mc.get(date)?.c ?? 0) * 1e6) / 1e6,
    }));
    const sum = (f: (s: (typeof series)[number]) => number) => series.reduce((a, s) => a + f(s), 0);
    const uzs = sum((s) => s.revenueUzs);
    const stars = sum((s) => s.revenueStars);
    const aiCostUsd = Math.round(sum((s) => s.aiCostUsd) * 1e6) / 1e6;
    const revenueUsd = uzs / UZS_PER_USD + stars * STAR_USD;
    const [au] = await rows<{ c: number }>(sql`select count(distinct u)::int c from (
        select user_id u from video_projects where created_at >= ${since}
        union select user_id from ledger_entries where created_at >= ${since}
        union select user_id from ai_calls where created_at >= ${since} and user_id is not null) x`);
    return {
      range,
      since: since.toISOString(),
      newUsers: sum((s) => s.newUsers),
      activeUsers: au?.c ?? 0,
      videos: { done: sum((s) => s.videosDone), failed: sum((s) => s.videosFailed) },
      revenue: { uzs, stars, creditsSold: (await rows<{ c: number }>(sql`select coalesce(sum(credits + bonus_credits), 0)::int c from payments where status = 'paid' and provider <> 'test' and paid_at >= ${since}`))[0]!.c },
      aiCostUsd,
      /** estimated: revenue converted with UZS_PER_USD / STAR_USD constants; null when there is no revenue */
      grossMarginPct: revenueUsd > 0 ? Math.round(((revenueUsd - aiCostUsd) / revenueUsd) * 1000) / 10 : null,
      series,
    };
  }
}
