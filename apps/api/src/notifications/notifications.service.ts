import { Inject, Injectable } from '@nestjs/common';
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

/**
 * Cross-domain notification sink. Any module may inject it (NotificationsModule is global).
 * Stable API for wave 2: `notify(userId, {type,title,body?,link?})`. The notifications agent
 * owns the rest (listing, read state, Telegram delivery job).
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
}
