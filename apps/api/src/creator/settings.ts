import { eq } from 'drizzle-orm';
import type { Db } from '../db/client';
import {
  NOTIFY_CATEGORIES,
  NOTIFY_CHANNELS,
  userSettings,
  type NotifyCategory,
  type NotifyChannel,
  type NotifyPrefs,
} from '../db/schema';

export type NotifyMatrix = Record<NotifyCategory, Record<NotifyChannel, boolean>>;

/** Defaults follow the Stitch "Sozlamalar" screen: everything on except content-plan reminders. */
export const DEFAULT_PREFS: NotifyMatrix = {
  video: { inApp: true, telegram: true },
  sales: { inApp: true, telegram: true },
  comments: { inApp: true, telegram: true },
  plan: { inApp: false, telegram: false },
  news: { inApp: true, telegram: true },
};

export function mergePrefs(overrides: NotifyPrefs | null | undefined): NotifyMatrix {
  const out = {} as NotifyMatrix;
  for (const c of NOTIFY_CATEGORIES) {
    out[c] = { ...DEFAULT_PREFS[c] };
    for (const ch of NOTIFY_CHANNELS) {
      const v = overrides?.[c]?.[ch];
      if (typeof v === 'boolean') out[c][ch] = v;
    }
  }
  return out;
}

/**
 * Maps a notification `type` (see NotificationsService) to a settings category. `null` = always
 * delivered (system, bonus, payment receipts, support answers).
 */
export function notifyCategoryOf(type: string): NotifyCategory | null {
  if (type.startsWith('video_')) return 'video';
  if (type.startsWith('prompt_') || type.startsWith('payout') || type === 'sale') return 'sales';
  if (type.startsWith('comment')) return 'comments';
  if (type.startsWith('plan')) return 'plan';
  if (type === 'news' || type === 'promo' || type === 'new_templates' || type === 'marketing') return 'news';
  return null;
}

/**
 * For the notifications agent / Telegram delivery: should a notification of `type` reach `userId`
 * on `channel`? Soft-deleted accounts get nothing.
 */
export async function isNotificationEnabled(db: Pick<Db, 'select'>, userId: string, type: string, channel: NotifyChannel): Promise<boolean> {
  const [row] = await db.select().from(userSettings).where(eq(userSettings.userId, userId));
  if (row?.deletedAt) return false;
  const cat = notifyCategoryOf(type);
  if (!cat) return true;
  return mergePrefs(row?.notifyPrefs)[cat][channel];
}
