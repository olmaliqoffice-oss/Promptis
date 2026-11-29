import { Inject, Injectable } from '@nestjs/common';
import { sql } from 'drizzle-orm';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { STAR_USD, TASHKENT_OFFSET_MS, TASHKENT_TZ, UZS_PER_USD } from './admin.constants';
import type { MetricsRange } from './admin-metrics.service';

const DAYS: Record<MetricsRange, number> = { today: 1, '7d': 7, '30d': 30 };
const DAY_MS = 86_400_000;
const dayKey = (ms: number) => new Date(ms + TASHKENT_OFFSET_MS).toISOString().slice(0, 10);
const r6 = (n: number) => Math.round(n * 1e6) / 1e6;

/** Read-only analytics for the dashboard (all from real tables, Asia/Tashkent days). */
@Injectable()
export class AdminInsightsService {
  constructor(@Inject(DB) private readonly db: Db) {}

  private async rows<T>(q: ReturnType<typeof sql>): Promise<T[]> {
    return ((await this.db.execute(q)) as unknown as { rows: T[] }).rows;
  }

  async insights(range: MetricsRange, now = new Date()) {
    const n = DAYS[range];
    const todayStart = Date.parse(`${dayKey(now.getTime())}T00:00:00Z`) - TASHKENT_OFFSET_MS;
    const since = new Date(todayStart - (n - 1) * DAY_MS);
    const prevSince = new Date(since.getTime() - n * DAY_MS);
    const until = new Date(todayStart + DAY_MS);
    const keys: string[] = [];
    for (let i = n - 1; i >= 0; i--) keys.push(dayKey(todayStart - i * DAY_MS));
    const heatSince = new Date(todayStart - 29 * DAY_MS);
    const day = (col: string) => sql.raw(`to_char(${col} at time zone '${TASHKENT_TZ}', 'YYYY-MM-DD')`);
    const local = (col: string) => sql.raw(`(${col} at time zone '${TASHKENT_TZ}')`);
    const rows = this.rows.bind(this);
    const starUzs = STAR_USD * UZS_PER_USD;
    // money in so'm-equivalent: UZS as is, stars converted with the same constants as the margin figure
    const uzsEq = sql.raw(`(case when currency = 'XTR' then amount * ${starUzs} else amount end)`);

    const [funnel, byProvider, byProduct, market, aiTask, aiProvider, topPrompts, videoStatus, render, agentRows, agentDaily, heat, prevRow, daily] = await Promise.all([
      rows<{ registered: number; onboarded: number; used: number; video: number; paid: number }>(sql`
        with c as (select u.id, u.onboarded_at is not null onb,
            (exists (select 1 from prompt_copies x where x.user_id = u.id) or exists (select 1 from prompt_purchases x where x.user_id = u.id)) used,
            exists (select 1 from video_projects x where x.user_id = u.id) vid,
            exists (select 1 from payments x where x.user_id = u.id and x.status = 'paid' and x.provider <> 'test') paid
          from users u where u.created_at >= ${since})
        select count(*)::int registered,
          count(*) filter (where onb)::int onboarded,
          count(*) filter (where onb and used)::int used,
          count(*) filter (where onb and used and vid)::int video,
          count(*) filter (where onb and used and vid and paid)::int paid from c`),
      rows<{ provider: string; payments: number; uzs: number }>(sql`
        select provider, count(*)::int payments, coalesce(sum(${uzsEq}), 0)::float8 uzs from payments
        where status = 'paid' and paid_at >= ${since} group by provider order by 3 desc`),
      rows<{ product: string; payments: number; uzs: number }>(sql`
        select case when plan_id is not null then 'plans' else 'packages' end product, count(*)::int payments,
          coalesce(sum(${uzsEq}), 0)::float8 uzs from payments
        where status = 'paid' and provider <> 'test' and paid_at >= ${since} group by 1 order by 3 desc`),
      rows<{ purchases: number; credits: number }>(sql`
        select count(*)::int purchases, coalesce(sum(price_credits), 0)::int credits from prompt_purchases where created_at >= ${since}`),
      rows<{ task: string; calls: number; errors: number; cost: number }>(sql`
        select task, count(*)::int calls, count(*) filter (where not ok)::int errors, coalesce(sum(cost_usd), 0)::float8 cost
        from ai_calls where created_at >= ${since} group by task order by 4 desc, 2 desc limit 8`),
      rows<{ provider: string; calls: number; errors: number; cost: number }>(sql`
        select provider, count(*)::int calls, count(*) filter (where not ok)::int errors, coalesce(sum(cost_usd), 0)::float8 cost
        from ai_calls where created_at >= ${since} group by provider order by 4 desc, 2 desc`),
      rows<{ id: string; title: string; copies: number; purchases: number }>(sql`
        select p.id, p.title, coalesce(c.n, 0)::int copies, coalesce(b.n, 0)::int purchases from prompts p
        left join (select prompt_id, count(*) n from prompt_copies where created_at >= ${since} group by 1) c on c.prompt_id = p.id
        left join (select prompt_id, count(*) n from prompt_purchases where created_at >= ${since} group by 1) b on b.prompt_id = p.id
        where coalesce(c.n, 0) + coalesce(b.n, 0) > 0 order by coalesce(c.n, 0) + coalesce(b.n, 0) desc, p.title limit 5`),
      rows<{ status: string; c: number }>(sql`select status, count(*)::int c from video_projects where created_at >= ${since} group by 1`),
      rows<{ avg: number | null; n: number }>(sql`
        select avg(extract(epoch from (updated_at - created_at)))::float8 avg, count(*)::int n
        from video_projects where status = 'done' and created_at >= ${since}`),
      rows<{ key: string; name: string; floor: number; enabled: boolean; runs: number; failed: number; cost: number; reports: number; proposals: number }>(sql`
        select a.key, a.name, a.floor, a.enabled,
          coalesce(r.runs, 0)::int runs, coalesce(r.failed, 0)::int failed, coalesce(r.cost, 0)::float8 cost,
          coalesce(rp.n, 0)::int reports, coalesce(ap.n, 0)::int proposals
        from agents a
        left join (select agent_key, count(*) runs, count(*) filter (where ok = false) failed, sum(cost_usd) cost from agent_runs where started_at >= ${since} group by 1) r on r.agent_key = a.key
        left join (select agent_key, count(*) n from agent_reports where created_at >= ${since} group by 1) rp on rp.agent_key = a.key
        left join (select agent_key, count(*) n from approvals where created_at >= ${since} group by 1) ap on ap.agent_key = a.key
        order by a.floor, a.key`),
      rows<{ key: string; d: string; runs: number; reports: number; proposals: number; cost: number }>(sql`
        select k key, d, sum(runs)::int runs, sum(reports)::int reports, sum(proposals)::int proposals, sum(cost)::float8 cost from (
          select agent_key k, ${day('started_at')} d, 1 runs, 0 reports, 0 proposals, cost_usd::float8 cost from agent_runs where started_at >= ${since}
          union all select agent_key, ${day('created_at')}, 0, 1, 0, 0 from agent_reports where created_at >= ${since}
          union all select agent_key, ${day('created_at')}, 0, 0, 1, 0 from approvals where created_at >= ${since} and agent_key is not null
        ) x group by 1, 2`),
      rows<{ dow: number; hr: number; c: number }>(sql`
        select extract(isodow from ts)::int dow, extract(hour from ts)::int hr, count(*)::int c from (
          select ${local('created_at')} ts from prompt_copies where created_at >= ${heatSince}
          union all select ${local('created_at')} from video_projects where created_at >= ${heatSince}
          union all select ${local('created_at')} from assistant_messages where created_at >= ${heatSince} and role = 'user'
        ) x group by 1, 2`),
      rows<{ users: number; videos: number; revenue: number; ai: number }>(sql`
        select (select count(*) from users where created_at >= ${prevSince} and created_at < ${since})::int users,
          (select count(*) from video_projects where status = 'done' and created_at >= ${prevSince} and created_at < ${since})::int videos,
          (select coalesce(sum(${uzsEq}), 0) from payments where status = 'paid' and provider <> 'test' and paid_at >= ${prevSince} and paid_at < ${since})::float8 revenue,
          (select coalesce(sum(cost_usd), 0) from ai_calls where created_at >= ${prevSince} and created_at < ${since})::float8 ai`),
      rows<{ d: string; users: number; videos: number; revenue: number; ai: number }>(sql`
        select d, sum(users)::int users, sum(videos)::int videos, sum(revenue)::float8 revenue, sum(ai)::float8 ai from (
          select ${day('created_at')} d, 1 users, 0 videos, 0 revenue, 0 ai from users where created_at >= ${since} and created_at < ${until}
          union all select ${day('created_at')}, 0, 1, 0, 0 from video_projects where status = 'done' and created_at >= ${since} and created_at < ${until}
          union all select ${day('paid_at')}, 0, 0, ${uzsEq}, 0 from payments where status = 'paid' and provider <> 'test' and paid_at >= ${since} and paid_at < ${until}
          union all select ${day('created_at')}, 0, 0, 0, cost_usd::float8 from ai_calls where created_at >= ${since} and created_at < ${until}
        ) x group by d`),
    ]);

    const f = funnel[0] ?? { registered: 0, onboarded: 0, used: 0, video: 0, paid: 0 };
    const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 1000) / 10 : null);
    const steps = [
      { key: 'registered', count: f.registered },
      { key: 'onboarded', count: f.onboarded },
      { key: 'usedPrompt', count: f.used },
      { key: 'video', count: f.video },
      { key: 'paid', count: f.paid },
    ].map((s, i, a) => ({ ...s, pctOfFirst: pct(s.count, a[0]!.count), pctOfPrev: i === 0 ? null : pct(s.count, a[i - 1]!.count) }));

    const dm = new Map(daily.map((r) => [r.d, r]));
    const series = keys.map((date) => {
      const r = dm.get(date);
      return { date, users: r?.users ?? 0, videos: r?.videos ?? 0, revenueUzs: Math.round(r?.revenue ?? 0), aiCostUsd: r6(r?.ai ?? 0) };
    });
    const totalRevenue = Math.round(series.reduce((a, s) => a + s.revenueUzs, 0));
    const totalAi = r6(series.reduce((a, s) => a + s.aiCostUsd, 0));
    const p = prevRow[0] ?? { users: 0, videos: 0, revenue: 0, ai: 0 };

    const dailyByAgent = new Map<string, Map<string, { runs: number; reports: number; proposals: number; cost: number }>>();
    for (const r of agentDaily) {
      const m = dailyByAgent.get(r.key) ?? new Map();
      m.set(r.d, r);
      dailyByAgent.set(r.key, m);
    }
    const calls = aiTask.reduce((a, r) => a + r.calls, 0);
    const errs = aiTask.reduce((a, r) => a + r.errors, 0);
    const vTotal = videoStatus.reduce((a, r) => a + r.c, 0);
    const matrix: number[][] = Array.from({ length: 7 }, () => Array(24).fill(0) as number[]);
    for (const h of heat) matrix[h.dow - 1]![h.hr] = h.c;

    return {
      range,
      since: since.toISOString(),
      days: keys,
      kpi: {
        revenueUzs: totalRevenue,
        newUsers: series.reduce((a, s) => a + s.users, 0),
        videosDone: series.reduce((a, s) => a + s.videos, 0),
        aiCostUsd: totalAi,
        marginPct: totalRevenue > 0 ? Math.round((1 - (totalAi * UZS_PER_USD) / totalRevenue) * 1000) / 10 : null,
        prev: { revenueUzs: Math.round(p.revenue), newUsers: p.users, videosDone: p.videos, aiCostUsd: r6(p.ai) },
      },
      series,
      funnel: steps,
      revenueByProvider: byProvider.map((r) => ({ provider: r.provider, payments: r.payments, uzs: Math.round(r.uzs) })),
      revenueByProduct: {
        items: byProduct.map((r) => ({ product: r.product, payments: r.payments, uzs: Math.round(r.uzs) })),
        marketplace: { purchases: market[0]?.purchases ?? 0, credits: market[0]?.credits ?? 0 },
      },
      aiCost: {
        totalUsd: r6(aiTask.reduce((a, r) => a + r.cost, 0)),
        calls,
        errorRatePct: pct(errs, calls),
        byTask: aiTask.map((r) => ({ task: r.task, calls: r.calls, errors: r.errors, costUsd: r6(r.cost), errorRatePct: pct(r.errors, r.calls) })),
        byProvider: aiProvider.map((r) => ({ provider: r.provider, calls: r.calls, errors: r.errors, costUsd: r6(r.cost), errorRatePct: pct(r.errors, r.calls) })),
      },
      topPrompts,
      videos: {
        total: vTotal,
        byStatus: videoStatus.map((r) => ({ status: r.status, count: r.c })).sort((a, b) => b.count - a.count),
        avgRenderSeconds: render[0]?.avg == null ? null : Math.round(render[0].avg),
      },
      agents: agentRows.map((a) => ({
        key: a.key, name: a.name, floor: a.floor, enabled: a.enabled,
        runs: a.runs, failed: a.failed, reports: a.reports, proposals: a.proposals, costUsd: r6(a.cost),
        daily: keys.map((d) => dailyByAgent.get(a.key)?.get(d)?.runs ?? 0),
      })),
      activity: { days: 30, matrix, total: heat.reduce((a, h) => a + h.c, 0) },
    };
  }
}
