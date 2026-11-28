import { Inject, Injectable, Logger, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import { CONFIG, type Config } from '../config';
import { BotApiError, isDummyToken, type TgUpdate } from './bot-api';
import { TelegramService } from './telegram.service';

/** Whether the getUpdates loop may run for this config/process. */
export function pollingAllowed(config: Pick<Config, 'telegramBotToken' | 'nodeEnv' | 'telegramPolling'>, env: NodeJS.ProcessEnv = process.env): boolean {
  if (config.telegramPolling === false) return false;
  if (config.nodeEnv === 'test' || env.VITEST) return false;
  return !isDummyToken(config.telegramBotToken);
}

/**
 * Long-polling `getUpdates` loop (one per API process). Disabled in tests, with the dummy token and
 * with TELEGRAM_POLLING=0. If a webhook is registered for the bot Telegram answers 409 and we stop.
 */
@Injectable()
export class TelegramPoller implements OnApplicationBootstrap, OnApplicationShutdown {
  private readonly logger = new Logger('TelegramPoller');
  private abort: AbortController | undefined;
  private loop: Promise<void> | undefined;
  private offset = 0;

  constructor(
    @Inject(CONFIG) private readonly config: Config,
    @Inject(TelegramService) private readonly telegram: TelegramService,
  ) {}

  onApplicationBootstrap(): void {
    if (!pollingAllowed(this.config)) return;
    this.abort = new AbortController();
    this.loop = this.run(this.abort.signal);
  }

  async onApplicationShutdown(): Promise<void> {
    this.abort?.abort();
    await this.loop?.catch(() => undefined);
  }

  private async run(signal: AbortSignal): Promise<void> {
    const username = await this.telegram.botUsername();
    this.logger.log(`Polling updates${username ? ` for @${username}` : ''}`);
    let failures = 0;
    while (!signal.aborted) {
      try {
        const updates = await this.telegram.bot.call<TgUpdate[]>(
          'getUpdates',
          { offset: this.offset, timeout: 25, allowed_updates: ['message', 'pre_checkout_query'] },
          AbortSignal.any([signal, AbortSignal.timeout(40_000)]),
        );
        failures = 0;
        for (const u of updates) {
          this.offset = u.update_id + 1;
          await this.telegram.handleUpdate(u).catch((e: unknown) => this.logger.warn(`Update ${u.update_id} failed: ${describe(e)}`));
        }
      } catch (e) {
        if (signal.aborted) break;
        if (e instanceof BotApiError && e.status === 409) {
          this.logger.warn('getUpdates conflict (webhook set or another poller running); polling stopped');
          return;
        }
        failures++;
        const delay = e instanceof BotApiError && e.retryAfter ? e.retryAfter * 1000 : Math.min(60_000, 2000 * 2 ** Math.min(failures, 5));
        if (failures <= 3 || failures % 20 === 0) this.logger.warn(`getUpdates failed (${failures}): ${describe(e)}`);
        await sleep(delay, signal);
      }
    }
  }
}

function describe(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      resolve();
    }, { once: true });
  });
}
