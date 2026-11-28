import type { Config } from '../config';

/** Minimal Telegram Bot API shapes we use. */
export interface TgUser {
  id: number;
  first_name?: string;
  username?: string;
  language_code?: string;
}
export interface TgSuccessfulPayment {
  currency: string;
  total_amount: number;
  invoice_payload: string;
  telegram_payment_charge_id: string;
  provider_payment_charge_id?: string;
}
export interface TgMessage {
  message_id: number;
  from?: TgUser;
  chat: { id: number; type?: string };
  text?: string;
  successful_payment?: TgSuccessfulPayment;
}
export interface TgPreCheckoutQuery {
  id: string;
  from: TgUser;
  currency: string;
  total_amount: number;
  invoice_payload: string;
}
export interface TgUpdate {
  update_id: number;
  message?: TgMessage;
  pre_checkout_query?: TgPreCheckoutQuery;
}

/** `(method, params, signal) => result` — swap in tests for a fake Bot API (no network). */
export type BotTransport = (method: string, params: Record<string, unknown>, signal?: AbortSignal) => Promise<unknown>;

export class BotApiError extends Error {
  constructor(
    readonly method: string,
    readonly status: number,
    readonly description: string,
    readonly retryAfter?: number,
  ) {
    // never include the token or the URL in messages
    super(`Telegram ${method} failed (${status}): ${description}`);
    this.name = 'BotApiError';
  }
}

/** The `.env.example` placeholder token (`000000000:...`) means "no real bot". */
export function isDummyToken(token: string): boolean {
  return !token || token.startsWith('000000000:') || !/^\d+:[\w-]+$/.test(token);
}

/**
 * Thin Bot API client. `enabled` is false with the dummy token, and in tests unless a transport was
 * injected (so other teams' tests never reach the network through notify() → Telegram delivery).
 */
export class BotApi {
  private transport: BotTransport | undefined;
  private readonly realEnabled: boolean;

  constructor(private readonly config: Pick<Config, 'telegramBotToken' | 'nodeEnv'>) {
    this.realEnabled = !isDummyToken(config.telegramBotToken) && config.nodeEnv !== 'test';
  }

  get enabled(): boolean {
    return this.transport !== undefined || this.realEnabled;
  }

  /** Test hook: route every call to `transport` instead of api.telegram.org. */
  useTransport(transport: BotTransport | undefined): void {
    this.transport = transport;
  }

  async call<T = unknown>(method: string, params: Record<string, unknown> = {}, signal?: AbortSignal): Promise<T> {
    if (this.transport) return (await this.transport(method, params, signal)) as T;
    if (!this.realEnabled) throw new BotApiError(method, 503, 'bot disabled');
    const res = await fetch(`https://api.telegram.org/bot${this.config.telegramBotToken}/${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
      signal: signal ?? AbortSignal.timeout(15_000),
    });
    let body: { ok?: boolean; result?: unknown; description?: string; parameters?: { retry_after?: number } };
    try {
      body = (await res.json()) as typeof body;
    } catch {
      throw new BotApiError(method, res.status, 'invalid response');
    }
    if (!res.ok || !body.ok) throw new BotApiError(method, res.status, body.description ?? 'error', body.parameters?.retry_after);
    return body.result as T;
  }
}
