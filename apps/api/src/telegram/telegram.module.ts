import { Global, Inject, Module, type OnModuleInit } from '@nestjs/common';
import { CONFIG, type Config } from '../config';
import { JobQueue } from '../jobs/jobs.service';
import { NotificationsService, type NotifyInput } from '../notifications/notifications.service';
import { BotApi } from './bot-api';
import { TelegramPoller } from './telegram.poller';
import { NOTIFY_TELEGRAM_JOB, TelegramService } from './telegram.service';

/**
 * Telegram bot (wallet team): Bot API client, `/start`, Stars invoices (payments module listens for
 * pre_checkout_query / successful_payment), getUpdates polling, and Telegram delivery of notify().
 * Global: inject `TelegramService` anywhere (`sendMessage(telegramUserId, text, button?)`).
 */
@Global()
@Module({
  providers: [
    { provide: BotApi, useFactory: (config: Config) => new BotApi(config), inject: [CONFIG] },
    TelegramService,
    TelegramPoller,
  ],
  exports: [BotApi, TelegramService],
})
export class TelegramModule implements OnModuleInit {
  constructor(
    @Inject(JobQueue) private readonly jobs: JobQueue,
    @Inject(TelegramService) private readonly telegram: TelegramService,
    @Inject(NotificationsService) private readonly notifications: NotificationsService,
  ) {}

  onModuleInit(): void {
    this.jobs.registerHandler<{ notificationId: string }>(NOTIFY_TELEGRAM_JOB, async (p) => {
      await this.telegram.deliverNotification(p.notificationId);
    });

    // Best-effort Telegram copy of every in-app notification: wrap notify() so producers need no
    // change (the notifications module stays the single sink). Enqueue failures never break notify().
    const original = this.notifications.notify.bind(this.notifications);
    this.notifications.notify = async (userId: string, input: NotifyInput): Promise<string> => {
      const id = await original(userId, input);
      await this.telegram.enqueueDelivery(id).catch(() => undefined);
      return id;
    };
  }
}
