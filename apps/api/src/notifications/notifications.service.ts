import { Inject, Injectable } from '@nestjs/common';
import { and, count, desc, eq, inArray, isNull, lt } from 'drizzle-orm';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { notifications } from '../db/schema';

export interface NotifyInput {
  /** video_done | video_failed | prompt_sold | prompt_published | prompt_needs_fix | comment_rejected | payout | bonus | system */
  type: string;
  title: string;
  body?: string;
  /** in-app route, e.g. `/create/<id>/result` */
  link?: string;
}

/** `sales` = money coming in (Stitch "Sotuvlar" tab); everything else is `system` ("Tizim"). */
export type NotificationCategory = 'sales' | 'system';

export interface NotificationDTO {
  id: string;
  type: string;
  category: NotificationCategory;
  title: string;
  body: string;
  /** locale-less in-app route (row link, else the type's default), or null */
  link: string | null;
  read: boolean;
  createdAt: string;
}

const SALES_TYPES = new Set(['prompt_sold', 'payout', 'earning_available']);

/** Default in-app route per type when the producer didn't store one. */
const DEFAULT_LINKS: Record<string, string> = {
  prompt_sold: '/creator',
  earning_available: '/creator',
  payout: '/creator/payouts',
  prompt_published: '/creator',
  prompt_needs_fix: '/creator',
  prompt_rejected: '/creator',
  low_balance: '/wallet/credits',
  bonus: '/wallet',
  referral: '/profile/invite',
  plan_reminder: '/assistant/plan',
  video_done: '/profile/videos',
  video_failed: '/profile/videos',
};

export function categoryOf(type: string): NotificationCategory {
  return SALES_TYPES.has(type) ? 'sales' : 'system';
}

export function defaultLink(type: string): string | null {
  return DEFAULT_LINKS[type] ?? null;
}

/**
 * Cross-domain notification sink. Any module may inject it (NotificationsModule is global).
 * Stable API: `notify(userId, {type,title,body?,link?})`. Listing/read state live here too.
 */
@Injectable()
export class NotificationsService {
  constructor(@Inject(DB) private readonly db: Db) {}

  async notify(userId: string, input: NotifyInput): Promise<string> {
    const [row] = await this.db
      .insert(notifications)
      .values({ userId, type: input.type, title: input.title, body: input.body ?? '', link: input.link ?? null })
      .returning({ id: notifications.id });
    return row!.id;
  }

  async unreadCount(userId: string): Promise<number> {
    const [r] = await this.db
      .select({ n: count() })
      .from(notifications)
      .where(and(eq(notifications.userId, userId), isNull(notifications.readAt)));
    return Number(r?.n ?? 0);
  }

  /** Newest first. `before` = ISO createdAt cursor of the last item already shown. */
  async list(userId: string, opts: { limit: number; before?: Date }): Promise<{ items: NotificationDTO[]; nextCursor: string | null }> {
    const rows = await this.db
      .select()
      .from(notifications)
      .where(and(eq(notifications.userId, userId), opts.before ? lt(notifications.createdAt, opts.before) : undefined))
      .orderBy(desc(notifications.createdAt), desc(notifications.id))
      .limit(opts.limit + 1);
    const page = rows.slice(0, opts.limit);
    return {
      items: page.map((r) => ({
        id: r.id,
        type: r.type,
        category: categoryOf(r.type),
        title: r.title,
        body: r.body,
        link: r.link ?? defaultLink(r.type),
        read: r.readAt !== null,
        createdAt: r.createdAt.toISOString(),
      })),
      nextCursor: rows.length > opts.limit ? page[page.length - 1]!.createdAt.toISOString() : null,
    };
  }

  /** Marks the given ids (only the user's own) or all unread as read. Idempotent. Returns rows changed. */
  async markRead(userId: string, target: { ids?: string[]; all?: boolean }): Promise<number> {
    if (!target.all && (!target.ids || target.ids.length === 0)) return 0;
    const rows = await this.db
      .update(notifications)
      .set({ readAt: new Date() })
      .where(
        and(
          eq(notifications.userId, userId),
          isNull(notifications.readAt),
          target.all ? undefined : inArray(notifications.id, target.ids!),
        ),
      )
      .returning({ id: notifications.id });
    return rows.length;
  }
}
