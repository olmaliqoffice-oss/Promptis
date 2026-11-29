import { sql } from 'drizzle-orm';
import { boolean, check, index, integer, jsonb, numeric, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { createdAt, inList, updatedAt } from './_helpers';
import { users } from './users';

export const AGENT_STATUSES = ['idle', 'working', 'error', 'disabled'] as const;
export const REPORT_SEVERITIES = ['info', 'warn', 'critical'] as const;
export const APPROVAL_STATUSES = ['pending', 'approved', 'rejected', 'expired', 'failed'] as const;

/** AI staff of the Promtis office (design: docs/superpowers/specs/2026-11-30-admin-office-agents-design.md). */
export const agents = pgTable(
  'agents',
  {
    key: text('key').primaryKey(),
    name: text('name').notNull(),
    floor: integer('floor').notNull(),
    role: text('role').notNull(),
    enabled: boolean('enabled').notNull().default(true),
    scheduleMinutes: integer('schedule_minutes').notNull().default(60),
    dailyBudgetUsd: numeric('daily_budget_usd', { precision: 10, scale: 4 }).notNull().default('0.10'),
    /** per-action risk override: { "user.block": "auto" | "approval" } */
    riskPolicy: jsonb('risk_policy').$type<Record<string, 'auto' | 'approval'>>().notNull().default(sql`'{}'::jsonb`),
    status: text('status', { enum: AGENT_STATUSES }).notNull().default('idle'),
    currentTask: text('current_task'),
    lastRunAt: timestamp('last_run_at', { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [check('agents_status_chk', inList(t.status, AGENT_STATUSES))],
);

export const agentRuns = pgTable(
  'agent_runs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    agentKey: text('agent_key').notNull().references(() => agents.key),
    trigger: text('trigger').notNull().default('schedule'),
    startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
    ok: boolean('ok'),
    output: jsonb('output').$type<unknown>(),
    costUsd: numeric('cost_usd', { precision: 10, scale: 6 }).notNull().default('0'),
    error: text('error'),
  },
  (t) => [index('agent_runs_agent_idx').on(t.agentKey, t.startedAt)],
);

/** A "paper card" an agent produces; the secretary collects undelivered ones into a brief. */
export const agentReports = pgTable(
  'agent_reports',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    runId: uuid('run_id').references(() => agentRuns.id),
    agentKey: text('agent_key').notNull().references(() => agents.key),
    title: text('title').notNull(),
    body: text('body').notNull().default(''),
    severity: text('severity', { enum: REPORT_SEVERITIES }).notNull().default('info'),
    deliveredAt: timestamp('delivered_at', { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    check('agent_reports_severity_chk', inList(t.severity, REPORT_SEVERITIES)),
    index('agent_reports_created_idx').on(t.createdAt),
  ],
);

/** Risky actions proposed by agents (or the system) waiting for the founder. Shared by both admin views. */
export const approvals = pgTable(
  'approvals',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    agentKey: text('agent_key').references(() => agents.key),
    runId: uuid('run_id').references(() => agentRuns.id),
    /** e.g. user.block, user.credit_adjust, payout.approve, prompt.publish */
    action: text('action').notNull(),
    targetType: text('target_type').notNull(),
    targetId: text('target_id').notNull(),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
    reason: text('reason').notNull().default(''),
    status: text('status', { enum: APPROVAL_STATUSES }).notNull().default('pending'),
    decidedBy: uuid('decided_by').references(() => users.id),
    decidedAt: timestamp('decided_at', { withTimezone: true }),
    result: text('result'),
    createdAt: createdAt(),
  },
  (t) => [
    check('approvals_status_chk', inList(t.status, APPROVAL_STATUSES)),
    uniqueIndex('approvals_pending_uq').on(t.action, t.targetId).where(sql`status = 'pending'`),
    index('approvals_status_idx').on(t.status, t.createdAt),
  ],
);

export const secretaryBriefs = pgTable('secretary_briefs', {
  id: uuid('id').primaryKey().defaultRandom(),
  text: text('text').notNull(),
  metrics: jsonb('metrics').$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
  reportIds: jsonb('report_ids').$type<string[]>().notNull().default(sql`'[]'::jsonb`),
  createdAt: createdAt(),
});
