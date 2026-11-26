import { index, pgTable, text, timestamp, unique, uuid } from 'drizzle-orm/pg-core';
import { createdAt } from './_helpers';
import { users } from './users';

/**
 * Search history (search domain). One row per (user, normalized query); repeating a query bumps
 * `last_at`. Recent = a user's last 10 by `last_at`; popular = most users per query in 30 days.
 */
export const searchQueries = pgTable(
  'search_queries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    /** as typed last time (trimmed) */
    query: text('query').notNull(),
    /** lower-cased, collapsed whitespace — the dedupe key */
    queryNorm: text('query_norm').notNull(),
    createdAt: createdAt(),
    lastAt: timestamp('last_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    unique('search_queries_user_query_uq').on(t.userId, t.queryNorm),
    index('search_queries_user_last_idx').on(t.userId, t.lastAt),
    index('search_queries_norm_idx').on(t.queryNorm, t.lastAt),
  ],
);
