'use client';

import { useApi, type UseApiResult } from './useApi';
import { useSession } from './session';

/** Typed shapes of the admin API (see apps/api/src/admin + agents controllers). */
export type Range = 'today' | '7d' | '30d';
export interface SeriesPoint {
  date: string;
  newUsers: number;
  activeUsers: number;
  videosDone: number;
  videosFailed: number;
  revenueUzs: number;
  revenueStars: number;
  aiCostUsd: number;
}
export interface Metrics {
  range: Range;
  newUsers: number;
  activeUsers: number;
  videos: { done: number; failed: number };
  revenue: { uzs: number; stars: number; creditsSold: number };
  aiCostUsd: number;
  grossMarginPct: number | null;
  series: SeriesPoint[];
}
export interface AdminUserRow { id: string; displayName: string | null; role: string; createdAt: string; blocked: boolean }
export interface AdminUserDetail extends AdminUserRow {
  referralCode: string;
  providers: string[];
  balance: { cash: number; bonus: number };
  payments: { id: string; provider: string; amount: number; currency: string; status: string; createdAt: string }[];
  videos: { id: string; title: string | null; status: string; priceCredits: number; createdAt: string }[];
}
export interface PaymentRow { id: string; userId: string; provider: string; amount: number; currency: string; credits: number; bonusCredits: number; status: string; createdAt: string; paidAt: string | null }
export interface PayoutRow { id: string; creatorId: string; amount: number; method: string; details: string | null; status: string; reason: string | null; createdAt: string }
export interface Moderation {
  prompts: { id: string; title: string; status: string; aiScore: number | null; statusReason: string | null; createdAt: string }[];
  comments: { id: string; text: string; modScore: number | null; createdAt: string }[];
  reports: { id: string; targetType: string; targetId: string; reason: string; details: string | null; createdAt: string }[];
  counts: { prompts: number; comments: number; reports: number };
}
export type CatalogKind = 'prompts' | 'templates' | 'voices' | 'packages';
export interface CatalogItem { id: string; [k: string]: unknown }
export interface AuditRow { id: string; actorId: string | null; action: string; targetType: string | null; targetId: string | null; data: Record<string, unknown>; createdAt: string }
export interface AgentRow {
  key: string; name: string; floor: number; role: string; enabled: boolean; status: string; currentTask: string | null;
  scheduleMinutes: number; dailyBudgetUsd: number; lastRunAt: string | null; todayCount: number;
}
export interface AgentRun { id: string; trigger: string; startedAt: string; finishedAt: string | null; ok: boolean | null; costUsd: number; error: string | null }
export interface ApprovalRow {
  id: string; agentKey: string | null; action: string; targetType: string; targetId: string;
  payload: Record<string, unknown>; reason: string | null; status: string; result: string | null; createdAt: string;
}
export interface OfficeState {
  agents: AgentRow[];
  brief: { id: string; text: string; createdAt: string } | null;
  pendingApprovals: number;
  secretaryTray: number;
  kpi: Record<string, number>;
}

export interface FunnelStep { key: 'registered' | 'onboarded' | 'usedPrompt' | 'video' | 'paid'; count: number; pctOfFirst: number | null; pctOfPrev: number | null }
export interface AiBreakRow { calls: number; errors: number; costUsd: number; errorRatePct: number | null }
export interface Insights {
  range: Range;
  days: string[];
  kpi: {
    revenueUzs: number; newUsers: number; videosDone: number; aiCostUsd: number; marginPct: number | null;
    prev: { revenueUzs: number; newUsers: number; videosDone: number; aiCostUsd: number };
  };
  series: { date: string; users: number; videos: number; revenueUzs: number; aiCostUsd: number }[];
  funnel: FunnelStep[];
  revenueByProvider: { provider: string; payments: number; uzs: number }[];
  revenueByProduct: { items: { product: string; payments: number; uzs: number }[]; marketplace: { purchases: number; credits: number } };
  aiCost: {
    totalUsd: number; calls: number; errorRatePct: number | null;
    byTask: (AiBreakRow & { task: string })[]; byProvider: (AiBreakRow & { provider: string })[];
  };
  topPrompts: { id: string; title: string; copies: number; purchases: number }[];
  videos: { total: number; byStatus: { status: string; count: number }[]; avgRenderSeconds: number | null };
  agents: { key: string; name: string; floor: number; enabled: boolean; runs: number; failed: number; reports: number; proposals: number; costUsd: number; daily: number[] }[];
  activity: { days: number; matrix: number[][]; total: number };
}

/** GET with the session token (waits for a session). */
export function useAdminApi<T>(path: string | null): UseApiResult<T> {
  return useApi<T>(path, { auth: true });
}

/** POST/PATCH helper bound to the session token. */
export function useAdminCall() {
  const { authedFetch } = useSession();
  return <T = unknown>(method: 'POST' | 'PATCH', path: string, body?: unknown) => authedFetch<T>(path, { method, body: body ?? {} });
}
