import { boolean, index, integer, numeric, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { createdAt } from './_helpers';
import { users } from './users';

/** One row per AI provider call (real or mock). Used for cost tracking and daily quotas. */
export const aiCalls = pgTable(
  'ai_calls',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id').references(() => users.id),
    /** domain task label, e.g. studio.script, assistant.plan30, comments.moderate */
    task: text('task').notNull(),
    /** text | image | tts | video | moderation */
    capability: text('capability').notNull(),
    provider: text('provider').notNull(),
    model: text('model').notNull(),
    /** tokens (text), images, characters (tts), seconds (video), items (moderation) */
    units: integer('units').notNull().default(0),
    unitType: text('unit_type').notNull(),
    costUsd: numeric('cost_usd', { precision: 12, scale: 6, mode: 'number' }).notNull().default(0),
    latencyMs: integer('latency_ms').notNull(),
    ok: boolean('ok').notNull(),
    error: text('error'),
    refId: text('ref_id'),
    createdAt: createdAt(),
  },
  (t) => [index('ai_calls_user_task_idx').on(t.userId, t.task, t.createdAt)],
);
