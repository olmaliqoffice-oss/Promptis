import { Inject, Injectable, Logger } from '@nestjs/common';
import { and, eq } from 'drizzle-orm';
import { resolveLocale, t } from '@promtis/core';
import { CONFIG, type Config } from '../config';
import type { Db } from '../db/client';
import { DB } from '../db/db.token';
import { authIdentities, notifications, users } from '../db/schema';
import { JobQueue } from '../jobs/jobs.service';
import { REFERRAL_BONUS_CREDITS } from '../wallet/wallet.constants';
import { BotApi, BotApiError, type TgMessage, type TgUpdate } from './bot-api';

export const NOTIFY_TELEGRAM_JOB = 'notify_telegram';

export interface MessageButton {
  text: string;
  /** opened as a Mini App (`web_app`) when it is our HTTPS web app URL, else as a plain link */
  url: string;
}

/** Returns true when the listener handled the update. */
export type UpdateListener = (update: TgUpdate) => Promise<boolean>;

/** `/start`, `/start ref_ABC`, `/start@PromtisBot ref_ABC` → { ref: 'ABC' } */
export function parseStart(text: string | undefined): { ref?: string } | null {
  const m = /^\/start(?:@\w+)?(?:\s+(\S+))?\s*$/.exec(text?.trim() ?? '');
  if (!m) return null;
  const payload = m[1];
  const ref = payload && /^ref_([A-Za-z0-9]{1,32})$/.exec(payload)?.[1];
  return ref ? { ref: ref.toUpperCase() } : {};
}

/**
 * Telegram bot: messages, Stars invoices, `/start`, update dispatch and best-effort delivery of
 * in-app notifications to users who have a Telegram identity. Global (see TelegramModule).
 */
@Injectable()
export class TelegramService {
  private readonly logger = new Logger('Telegram');
  private readonly listeners: UpdateListener[] = [];
  private username: string | undefined;

  constructor(
    @Inject(CONFIG) private readonly config: Config,
    @Inject(DB) private readonly db: Db,
    @Inject(BotApi) readonly bot: BotApi,
    @Inject(JobQueue) private readonly jobs: JobQueue,
  ) {}

  get enabled(): boolean {
    return this.bot.enabled;
  }

  /** Register a handler for updates the bot itself doesn't handle (payments module: Stars). */
  onUpdate(listener: UpdateListener): void {
    this.listeners.push(listener);
  }

  /** Bot @username (without @), resolved via getMe once and cached; undefined when unavailable. */
  async botUsername(): Promise<string | undefined> {
    if (this.username || !this.enabled) return this.username;
    try {
      const me = await this.bot.call<{ username?: string }>('getMe');
      this.username = me.username;
    } catch (e) {
      this.logger.warn(`getMe failed: ${e instanceof Error ? e.message : String(e)}`);
    }
    return this.username;
  }

  /** Mini App button (only for an HTTPS WEB_APP_URL; Telegram rejects anything else). */
  webAppButton(text: string, path = ''): MessageButton | undefined {
    const base = this.config.webAppUrl;
    if (!base || !base.startsWith('https://')) return undefined;
    return { text, url: `${base}${path}` };
  }

  async sendMessage(telegramUserId: string | number, text: string, button?: MessageButton): Promise<void> {
    const params: Record<string, unknown> = { chat_id: telegramUserId, text: text.slice(0, 4096) };
    if (button) {
      const isWebApp = !!this.config.webAppUrl && button.url.startsWith(this.config.webAppUrl) && button.url.startsWith('https://');
      params.reply_markup = {
        inline_keyboard: [[isWebApp ? { text: button.text, web_app: { url: button.url } } : { text: button.text, url: button.url }]],
      };
    }
    await this.bot.call('sendMessage', params);
  }

  /** Telegram Stars invoice link (currency XTR, no provider token). */
  createInvoiceLink(input: { title: string; description: string; payload: string; stars: number }): Promise<string> {
    return this.bot.call<string>('createInvoiceLink', {
      title: input.title.slice(0, 32),
      description: input.description.slice(0, 255),
      payload: input.payload,
      currency: 'XTR',
      prices: [{ label: input.title.slice(0, 32), amount: input.stars }],
    });
  }

  async answerPreCheckoutQuery(id: string, ok: boolean, errorMessage?: string): Promise<void> {
    await this.bot.call('answerPreCheckoutQuery', ok ? { pre_checkout_query_id: id, ok: true } : { pre_checkout_query_id: id, ok: false, error_message: errorMessage });
  }

  async telegramIdOf(userId: string): Promise<string | undefined> {
    const [row] = await this.db
      .select({ id: authIdentities.providerUserId })
      .from(authIdentities)
      .where(and(eq(authIdentities.userId, userId), eq(authIdentities.provider, 'telegram')));
    return row?.id;
  }

  /** Dispatches one update. Never throws for bad input; Bot API errors propagate to the caller (poller logs them). */
  async handleUpdate(update: TgUpdate): Promise<void> {
    const msg = update.message;
    if (msg?.text && !msg.successful_payment) {
      const start = parseStart(msg.text);
      if (start) {
        await this.handleStart(msg, start.ref);
        return;
      }
    }
    for (const listener of this.listeners) {
      if (await listener(update)) return;
    }
  }

  private async handleStart(msg: TgMessage, ref?: string): Promise<void> {
    const from = msg.from;
    let referred = false;
    if (from && ref) referred = await this.registerReferred(from, ref);
    const locale = 'uz-Latn';
    const text = referred
      ? `${t(locale, 'wallet.bot.welcome')}\n\n${t(locale, 'wallet.bot.welcomeRef', { n: REFERRAL_BONUS_CREDITS })}`
      : t(locale, 'wallet.bot.welcome');
    await this.sendMessage(msg.chat.id, text, this.webAppButton(t(locale, 'wallet.bot.open')));
  }

  /**
   * `/start ref_<code>` from someone without an account yet: create the user with `referred_by`
   * (the welcome bonus is granted on their first Mini App login, idempotently by identity).
   * Existing users are never re-attributed. Returns true when a referred user was created.
   */
  private async registerReferred(from: NonNullable<TgMessage['from']>, code: string): Promise<boolean> {
    const telegramId = String(from.id);
    const [existing] = await this.db
      .select({ id: authIdentities.userId })
      .from(authIdentities)
      .where(and(eq(authIdentities.provider, 'telegram'), eq(authIdentities.providerUserId, telegramId)));
    if (existing) return false;
    const [referrer] = await this.db.select({ id: users.id }).from(users).where(eq(users.referralCode, code));
    if (!referrer) return false;
    try {
      return await this.db.transaction(async (tx) => {
        const [user] = await tx
          .insert(users)
          .values({
            locale: resolveLocale(from.language_code),
            displayName: from.first_name || from.username || null,
            referredBy: referrer.id,
          })
          .returning({ id: users.id });
        const inserted = await tx
          .insert(authIdentities)
          .values({ userId: user!.id, provider: 'telegram', providerUserId: telegramId })
          .onConflictDoNothing()
          .returning({ id: authIdentities.id });
        if (inserted.length === 0) throw new RaceLost();
        return true;
      });
    } catch (e) {
      if (e instanceof RaceLost) return false;
      throw e;
    }
  }

  // ---- notification delivery (best-effort, via the job queue) ----

  async enqueueDelivery(notificationId: string): Promise<void> {
    if (!this.enabled) return;
    await this.jobs.enqueue(NOTIFY_TELEGRAM_JOB, { notificationId }, { maxAttempts: 3, dedupeKey: `tg-notify:${notificationId}` });
  }

  async deliverNotification(notificationId: string): Promise<'sent' | 'skipped'> {
    if (!this.enabled) return 'skipped';
    const [n] = await this.db.select().from(notifications).where(eq(notifications.id, notificationId));
    if (!n) return 'skipped';
    const chatId = await this.telegramIdOf(n.userId);
    if (!chatId) return 'skipped';
    const [u] = await this.db.select({ locale: users.locale }).from(users).where(eq(users.id, n.userId));
    const locale = resolveLocale(u?.locale);
    const text = n.body ? `${n.title}\n\n${n.body}` : n.title;
    const button = this.webAppButton(t(locale, 'wallet.bot.open'), n.link && n.link.startsWith('/') ? n.link : '');
    try {
      await this.sendMessage(chatId, text, button);
      return 'sent';
    } catch (e) {
      // 400 chat not found / 403 blocked by user: permanent, don't retry. 429/5xx/network: retry via the queue.
      if (e instanceof BotApiError && (e.status === 400 || e.status === 403)) return 'skipped';
      throw e;
    }
  }
}

class RaceLost extends Error {}
