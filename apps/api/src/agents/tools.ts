import { sql, type SQL } from 'drizzle-orm';
import type { Db } from '../db/client';
import { tashkentDayStart } from './time';

/** Read-only tools: compact JSON per agent. Never secrets; free text is PII-masked and truncated. */
export type ToolData = Record<string, unknown>;
export interface ToolEnv {
  db: Db;
  /** AI provider name per capability (mock | anthropic | gemini ...); never keys */
  providerNames: Record<string, string>;
  now: Date;
}
export type ToolFn = (env: ToolEnv) => Promise<ToolData>;

const PII_RE = /\d[\d\s().-]{6,}\d/g;
const SECRET_RE = /\b(?:sk|key|tok|bot)[-_:=A-Za-z0-9]{16,}\b|\b\d{6,}:[A-Za-z0-9_-]{20,}\b/g;

/** Masks phone/card-like digit runs and secret-looking tokens, truncates. */
export function maskText(v: unknown, max = 300): string {
  const s = String(v ?? '')
    .replace(SECRET_RE, '[yashirildi]')
    .replace(PII_RE, (m) => {
      const d = m.replace(/\D/g, '');
      return d.length >= 7 ? `${d.slice(0, 2)}***${d.slice(-2)}` : m;
    });
  return s.length > max ? `${s.slice(0, max)}…` : s;
}

async function rows<T>(db: Db, q: SQL): Promise<T[]> {
  const r = (await db.execute(q)) as unknown as { rows?: T[] } | T[];
  return Array.isArray(r) ? r : (r.rows ?? []);
}
const one = async <T>(db: Db, q: SQL): Promise<T> => (await rows<T>(db, q))[0] as T;
const n = (v: unknown): number => Number(v ?? 0);

const analytics: ToolFn = async ({ db }) => {
  const users = await one<Record<string, number>>(db, sql`select
    count(*)::int as total,
    count(*) filter (where created_at > now() - interval '24 hours')::int as "new24h",
    count(*) filter (where created_at > now() - interval '7 days')::int as "new7d",
    count(*) filter (where created_at > now() - interval '14 days' and created_at <= now() - interval '7 days')::int as "prev7d"
    from users`);
  const active = await one<{ d1: number; d7: number }>(db, sql`select
    count(distinct u) filter (where t > now() - interval '24 hours')::int as d1,
    count(distinct u) filter (where t > now() - interval '7 days')::int as d7
    from (select user_id as u, created_at as t from video_projects
          union all select user_id, created_at from ledger_entries
          union all select user_id, created_at from search_queries where user_id is not null) x`).catch(async () =>
    one<{ d1: number; d7: number }>(db, sql`select 0 as d1, 0 as d7`),
  );
  const funnel = await one<Record<string, number>>(db, sql`select
    count(*)::int as registered,
    count(*) filter (where onboarded_at is not null)::int as onboarded,
    count(*) filter (where exists (select 1 from video_projects v where v.user_id = users.id))::int as "startedProject",
    count(*) filter (where exists (select 1 from video_projects v where v.user_id = users.id and v.status = 'done'))::int as "doneVideo",
    count(*) filter (where exists (select 1 from payments p where p.user_id = users.id and p.status = 'paid'))::int as paid
    from users where created_at > now() - interval '7 days'`);
  const cohort = await one<Record<string, number>>(db, sql`select
    count(*)::int as size,
    count(*) filter (where exists (select 1 from video_projects v where v.user_id = users.id and v.created_at > now() - interval '7 days')
      or exists (select 1 from ledger_entries l where l.user_id = users.id and l.created_at > now() - interval '7 days'))::int as returned
    from users where created_at > now() - interval '14 days' and created_at <= now() - interval '7 days'`);
  return { users, activeUsers24h: n(active?.d1), activeUsers7d: n(active?.d7), funnel7d: funnel, cohort };
};

const fraud: ToolFn = async ({ db }) => ({
  referralBursts: await rows(db, sql`select referred_by as "referrerId", count(*)::int as "count24h" from users
    where referred_by is not null and created_at > now() - interval '24 hours'
    group by referred_by having count(*) >= 5 order by 2 desc limit 10`),
  bonusHeavy: await rows(db, sql`select l.user_id as "userId", sum(l.amount)::int as "bonus24h",
    round(extract(epoch from (now() - u.created_at)) / 3600)::int as "accountAgeH"
    from ledger_entries l join users u on u.id = l.user_id
    where l.pot = 'bonus' and l.amount > 0 and l.created_at > now() - interval '24 hours'
    group by l.user_id, u.created_at having sum(l.amount) >= 100 order by 2 desc limit 10`),
  paymentFailures: await rows(db, sql`select user_id as "userId",
    count(*) filter (where status = 'failed')::int as "failed7d", count(*) filter (where status = 'refunded')::int as "refunded7d"
    from payments where created_at > now() - interval '7 days'
    group by user_id having count(*) filter (where status in ('failed','refunded')) >= 3 order by 2 desc limit 10`),
});

const support: ToolFn = async ({ db }) => {
  const open = await rows<Record<string, unknown>>(db, sql`select id, user_id as "userId", topic, message,
    round(extract(epoch from (now() - created_at)) / 3600)::int as "ageH"
    from support_requests where status = 'open' order by created_at limit 15`);
  const c = await one<{ n: number }>(db, sql`select count(*)::int as n from support_requests where status = 'open'`);
  return { openCount: n(c?.n), open: open.map((r) => ({ ...r, topic: maskText(r.topic, 80), message: maskText(r.message) })) };
};

const reception: ToolFn = async ({ db }) => {
  const c = await one<{ a: number; b: number }>(db, sql`select
    count(*) filter (where created_at > now() - interval '24 hours')::int as a,
    count(*) filter (where created_at > now() - interval '24 hours' and onboarded_at is null)::int as b from users`);
  return {
    newUsers24h: n(c?.a),
    notOnboarded24h: n(c?.b),
    notOnboarded: await rows(db, sql`select id as "userId", persona,
      round(extract(epoch from (now() - created_at)) / 3600)::int as "ageH" from users
      where onboarded_at is null and created_at > now() - interval '7 days' and role = 'user' order by created_at desc limit 15`),
  };
};

const promptReview: ToolFn = async ({ db }) => {
  const inReview = await rows<Record<string, unknown>>(db, sql`select id, title, type, kind, price_credits as "priceCredits",
    ai_score as "aiScore", author_id as "authorId",
    case when kind = 'closed_recipe' then '' else left(coalesce(description, '') || ' | ' || body, 400) end as excerpt
    from prompts where status = 'review' order by created_at limit 10`);
  const c = await one<{ nf: number; p7: number }>(db, sql`select
    count(*) filter (where status = 'needs_fix')::int as nf,
    count(*) filter (where status = 'published' and published_at > now() - interval '7 days')::int as p7 from prompts`);
  return {
    inReview: inReview.map((r) => ({ ...r, title: maskText(r.title, 100), excerpt: maskText(r.excerpt, 400) })),
    needsFix: n(c?.nf),
    published7d: n(c?.p7),
    lowRated: await rows(db, sql`select id, left(title, 100) as title, rating_avg as "ratingAvg", rating_count as "ratingCount", uses_count as uses
      from prompts where status = 'published' and rating_count >= 5 and rating_avg < 3.5 order by rating_avg limit 5`),
  };
};

const videoQa: ToolFn = async ({ db }) => {
  const c = await one<Record<string, number>>(db, sql`select
    count(*) filter (where status = 'done')::int as done, count(*) filter (where status = 'failed')::int as failed,
    count(*) filter (where status = 'rendering')::int as rendering, count(*) filter (where status = 'queued')::int as queued,
    coalesce(round(avg(extract(epoch from (updated_at - created_at))) filter (where status = 'done')), 0)::int as "avgRenderSec"
    from video_projects where created_at > now() - interval '24 hours'`);
  const finished = n(c?.done) + n(c?.failed);
  const failed = await rows<Record<string, unknown>>(db, sql`select id, error, format, duration_s as "durationS" from video_projects
    where status = 'failed' and created_at > now() - interval '24 hours' order by created_at desc limit 8`);
  const top = await rows<Record<string, unknown>>(db, sql`select left(coalesce(error, '?'), 120) as error, count(*)::int as n from video_projects
    where status = 'failed' and created_at > now() - interval '24 hours' group by 1 order by 2 desc limit 5`);
  return {
    last24h: { done: n(c?.done), failed: n(c?.failed), rendering: n(c?.rendering), queued: n(c?.queued) },
    failureRatePct: finished > 0 ? Math.round((n(c?.failed) / finished) * 100) : null,
    avgRenderSec: n(c?.avgRenderSec),
    stuck: await rows(db, sql`select id, round(extract(epoch from (now() - updated_at)) / 60)::int as "ageMin", progress from video_projects
      where status in ('rendering','queued') and updated_at < now() - interval '30 minutes' order by updated_at limit 10`),
    topErrors: top.map((r) => ({ error: maskText(r.error, 120), n: r.n })),
    failedSamples: failed.map((r) => ({ ...r, error: maskText(r.error, 160) })),
  };
};

const moderation: ToolFn = async ({ db }) => {
  const pending = await rows<Record<string, unknown>>(db, sql`select id, prompt_id as "promptId", kind, text, mod_score as "modScore", mod_labels as labels
    from comments where status = 'pending' order by created_at limit 15`);
  const c = await one<{ n: number }>(db, sql`select count(*)::int as n from comments where status = 'pending'`);
  const reps = await rows<Record<string, unknown>>(db, sql`select id, target_type as "targetType", target_id as "targetId", reason, details
    from reports where status = 'open' order by created_at limit 15`);
  return {
    pendingCount: n(c?.n),
    pendingComments: pending.map((r) => ({ ...r, text: maskText(r.text, 200) })),
    openReports: reps.map((r) => ({ ...r, reason: maskText(r.reason, 120), details: maskText(r.details, 200) })),
    promptsInReview: await rows(db, sql`select id, left(title, 100) as title, ai_score as "aiScore" from prompts where status = 'review' order by created_at limit 10`),
  };
};

const catalog: ToolFn = async ({ db }) => {
  const tpl = await rows<{ kind: string; n: number }>(db, sql`select kind, count(*)::int as n from templates where active group by kind`);
  const f = await one<{ n: number }>(db, sql`select count(*)::int as n from prompts where status = 'published' and featured`);
  return {
    publishedByType: await rows(db, sql`select type, count(*)::int as n from prompts where status = 'published' group by type order by 2 desc`),
    topNiches: await rows(db, sql`select niche, sum(uses_count)::int as uses from prompts where status = 'published' and niche is not null group by niche order by 2 desc limit 5`),
    thinNiches: await rows(db, sql`select niche, count(*)::int as n from prompts where status = 'published' and niche is not null group by niche having count(*) < 3 order by 2 limit 8`),
    featured: n(f?.n),
    templates: { active: tpl.reduce((a, r) => a + n(r.n), 0), byKind: tpl },
  };
};

const infra: ToolFn = async ({ db }) => {
  const j = await one<Record<string, number>>(db, sql`select
    count(*) filter (where status = 'queued')::int as queued, count(*) filter (where status = 'running')::int as running,
    count(*) filter (where status = 'failed' and updated_at > now() - interval '24 hours')::int as "failed24h",
    count(*) filter (where status = 'done' and updated_at > now() - interval '24 hours')::int as "done24h" from jobs`);
  const old = await one<{ m: number | null }>(db, sql`select round(extract(epoch from (now() - min(run_after))) / 60)::int as m from jobs where status = 'queued' and run_after <= now()`);
  const failed = await rows<Record<string, unknown>>(db, sql`select type, count(*)::int as n, max(left(coalesce(last_error, ''), 160)) as "lastError" from jobs
    where status = 'failed' and updated_at > now() - interval '24 hours' group by type order by 2 desc limit 5`);
  const ai = await one<{ total: number; failed: number }>(db, sql`select count(*)::int as total, count(*) filter (where not ok)::int as failed from ai_calls where created_at > now() - interval '1 hour'`);
  return {
    jobs: j,
    oldestQueuedMin: n(old?.m),
    stuckRunning: await rows(db, sql`select id, type, round(extract(epoch from (now() - locked_at)) / 60)::int as minutes from jobs
      where status = 'running' and locked_at < now() - interval '10 minutes' order by locked_at limit 10`),
    failedByType: failed.map((r) => ({ ...r, lastError: maskText(r.lastError, 160) })),
    ai1h: { total: n(ai?.total), failed: n(ai?.failed) },
  };
};

const aiKeys: ToolFn = async ({ db, providerNames }) => {
  const r = await rows<Record<string, unknown>>(db, sql`select provider, capability, count(*)::int as total, count(*) filter (where not ok)::int as failed,
    count(*) filter (where not ok and (error ilike '%429%' or error ilike '%quota%' or error ilike '%exhausted%' or error ilike '%rate%'))::int as "quota429",
    max(case when not ok then left(error, 160) end) as "lastError"
    from ai_calls where created_at > now() - interval '24 hours' group by provider, capability order by 4 desc limit 12`);
  const c = await one<{ s: number }>(db, sql`select coalesce(sum(cost_usd), 0)::float as s from ai_calls where created_at > now() - interval '24 hours'`);
  return { providers: providerNames, last24h: r.map((x) => ({ ...x, lastError: maskText(x.lastError, 160) })), costUsd24h: Math.round(n(c?.s) * 10000) / 10000 };
};

const finance: ToolFn = async ({ db }) => {
  const rev = (iv: string) => rows(db, sql`select currency, sum(amount)::int as amount, count(*)::int as n from payments
    where status = 'paid' and paid_at > now() - ${sql.raw(`interval '${iv}'`)} group by currency`);
  const cost = (iv: string) => one<{ s: number }>(db, sql`select coalesce(sum(cost_usd), 0)::float as s from ai_calls where created_at > now() - ${sql.raw(`interval '${iv}'`)}`);
  const sold = await one<{ s: number }>(db, sql`select coalesce(sum(credits + bonus_credits), 0)::int as s from payments where status = 'paid' and paid_at > now() - interval '24 hours'`);
  const refunded = await one<{ n: number }>(db, sql`select count(*)::int as n from payments where status = 'refunded' and created_at > now() - interval '7 days'`);
  const earn = await one<{ a: number; p: number }>(db, sql`select coalesce(sum(amount) filter (where status = 'available'), 0)::int as a,
    coalesce(sum(amount) filter (where status = 'pending'), 0)::int as p from creator_earnings`);
  const [h24, d7, c24, c7] = await Promise.all([rev('24 hours'), rev('7 days'), cost('24 hours'), cost('7 days')]);
  return {
    revenue: { h24, d7 },
    creditsSold24h: n(sold?.s),
    aiCostUsd: { h24: Math.round(n(c24?.s) * 10000) / 10000, d7: Math.round(n(c7?.s) * 10000) / 10000 },
    refunded7d: { n: n(refunded?.n) },
    payoutsRequested: await rows(db, sql`select id, creator_id as "creatorId", amount, method,
      round(extract(epoch from (now() - created_at)) / 3600)::int as "ageH" from payouts where status = 'requested' order by created_at limit 10`),
    earnings: { available: n(earn?.a), pending: n(earn?.p) },
  };
};

const marketing: ToolFn = async ({ db }) => {
  const byDay = await rows(db, sql`select to_char((created_at at time zone 'Asia/Tashkent')::date, 'YYYY-MM-DD') as day, count(*)::int as n from users
    where created_at > now() - interval '7 days' group by 1 order by 1`);
  const ref = await one<{ n: number }>(db, sql`select count(*)::int as n from users where referred_by is not null and created_at > now() - interval '7 days'`);
  return {
    newUsersByDay7d: byDay,
    referred7d: n(ref?.n),
    topReferrers: await rows(db, sql`select referred_by as "referrerId", count(*)::int as n from users where referred_by is not null and created_at > now() - interval '7 days' group by 1 order by 2 desc limit 5`),
    promoRedemptions7d: await rows(db, sql`select c.code, count(*)::int as n from promo_redemptions r join promo_codes c on c.id = r.promo_code_id
      where r.created_at > now() - interval '7 days' group by c.code order by 2 desc limit 5`),
    paymentsByProvider7d: await rows(db, sql`select provider, count(*)::int as n, sum(amount)::int as amount from payments where status = 'paid' and paid_at > now() - interval '7 days' group by provider`),
  };
};

const hr: ToolFn = async ({ db }) => {
  const list = await rows<Record<string, unknown>>(db, sql`select a.key, a.enabled, a.status, a.schedule_minutes as "scheduleMinutes", a.last_run_at as "lastRunAt",
    (select count(*)::int from agent_runs r where r.agent_key = a.key and r.started_at > now() - interval '24 hours') as "runs24h",
    (select count(*)::int from agent_runs r where r.agent_key = a.key and r.started_at > now() - interval '24 hours' and r.ok = false) as "failed24h",
    (select coalesce(sum(r.cost_usd), 0)::float from agent_runs r where r.agent_key = a.key and r.started_at > now() - interval '24 hours') as "costUsd24h",
    (select count(*)::int from approvals p where p.agent_key = a.key and p.status = 'pending') as "pendingApprovals",
    (select count(*)::int from approvals p where p.agent_key = a.key and p.status in ('approved','rejected') and p.decided_at > now() - interval '7 days') as decided,
    (select count(*)::int from approvals p where p.agent_key = a.key and p.status = 'rejected' and p.decided_at > now() - interval '7 days') as rejected
    from agents a order by a.floor, a.key`);
  const now = Date.now();
  const agents = list.map((a) => {
    const last = a.lastRunAt ? new Date(a.lastRunAt as string).getTime() : null;
    const overdue = Boolean(a.enabled) && last !== null && now - last > 2 * n(a.scheduleMinutes) * 60_000;
    return {
      key: a.key, enabled: a.enabled, status: a.status, runs24h: a.runs24h, failed24h: a.failed24h,
      costUsd24h: Math.round(n(a.costUsd24h) * 10000) / 10000, lastRunAt: a.lastRunAt, overdue,
      pendingApprovals: a.pendingApprovals, rejectedPct7d: n(a.decided) >= 5 ? Math.round((n(a.rejected) / n(a.decided)) * 100) : null,
    };
  });
  return { agents, totalCostUsd24h: Math.round(agents.reduce((s, a) => s + a.costUsd24h, 0) * 10000) / 10000 };
};

/** Founder's four numbers for "today" (Tashkent day) — shared by the secretary and the office KPI chips. */
export async function kpiToday(db: Db, now: Date): Promise<Record<string, number>> {
  const start = tashkentDayStart(now).toISOString();
  const r = await one<Record<string, number>>(db, sql`select
    (select count(*)::int from users where created_at >= ${start}::timestamptz) as "newUsers",
    (select coalesce(sum(amount), 0)::int from payments where status = 'paid' and currency = 'UZS' and paid_at >= ${start}::timestamptz) as "revenueUzs",
    (select count(*)::int from video_projects where status = 'done' and updated_at >= ${start}::timestamptz) as "videosDone",
    (select count(*)::int from video_projects where status = 'failed' and updated_at >= ${start}::timestamptz) as "videosFailed",
    (select coalesce(sum(cost_usd), 0)::float from ai_calls where created_at >= ${start}::timestamptz) as "aiCostUsd"`);
  return {
    newUsers: n(r?.newUsers), revenueUzs: n(r?.revenueUzs), videosDone: n(r?.videosDone), videosFailed: n(r?.videosFailed),
    aiCostUsd: Math.round(n(r?.aiCostUsd) * 10000) / 10000,
  };
}

const secretary: ToolFn = async ({ db, now }) => {
  const reps = await rows<Record<string, unknown>>(db, sql`select id, agent_key as agent, severity, title, body from agent_reports
    where delivered_at is null and agent_key <> 'kotib'
    order by case severity when 'critical' then 0 when 'warn' then 1 else 2 end, created_at limit 30`);
  const counts = await one<Record<string, number>>(db, sql`select
    count(*) filter (where severity = 'info')::int as info, count(*) filter (where severity = 'warn')::int as warn,
    count(*) filter (where severity = 'critical')::int as critical from agent_reports where delivered_at is null and agent_key <> 'kotib'`);
  const p = await one<{ n: number }>(db, sql`select count(*)::int as n from approvals where status = 'pending'`);
  const k = await kpiToday(db, now);
  return {
    reports: reps.map((r) => ({ ...r, title: maskText(r.title, 120), body: maskText(r.body, 400) })),
    counts,
    pendingApprovals: n(p?.n),
    metrics: { newUsers24h: k.newUsers, revenueUzs24h: k.revenueUzs, videosDone24h: k.videosDone, videosFailed24h: k.videosFailed, aiCostUsd24h: k.aiCostUsd },
  };
};

export const AGENT_TOOLS: Record<string, ToolFn> = {
  tahlilchi: analytics,
  tekshiruvchi: fraud,
  operator: support,
  qabulxona: reception,
  prompt_muhandisi: promptReview,
  montaj_nazoratchisi: videoQa,
  moderator: moderation,
  kontent_muharriri: catalog,
  server_muhandisi: infra,
  kalit_qoriqchisi: aiKeys,
  buxgalter: finance,
  marketolog: marketing,
  xodimlar_bolimi: hr,
  kotib: secretary,
};
