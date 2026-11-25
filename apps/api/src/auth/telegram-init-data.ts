import { createHmac, timingSafeEqual } from 'node:crypto';

export class InvalidInitDataError extends Error {
  constructor() {
    super('Invalid initData');
    this.name = 'InvalidInitDataError';
  }
}

export interface TelegramIdentity {
  telegramId: string;
  firstName: string;
  username?: string;
  languageCode?: string;
}

const MAX_FUTURE_SKEW_SEC = 60;

/** Validates Telegram Mini App initData (HMAC per Telegram docs). Throws InvalidInitDataError without detail. */
export function validateInitData(
  initData: string,
  botToken: string,
  nowSec: number,
  maxAgeSec = 86400,
): TelegramIdentity {
  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash || !/^[0-9a-f]{64}$/i.test(hash)) throw new InvalidInitDataError();
  params.delete('hash');

  const dataCheckString = [...params.entries()]
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(botToken).digest();
  const expected = createHmac('sha256', secret).update(dataCheckString).digest();
  const given = Buffer.from(hash, 'hex');
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) throw new InvalidInitDataError();

  const authDate = Number(params.get('auth_date'));
  if (!Number.isInteger(authDate)) throw new InvalidInitDataError();
  if (nowSec - authDate > maxAgeSec || authDate - nowSec > MAX_FUTURE_SKEW_SEC) throw new InvalidInitDataError();

  let user: unknown;
  try {
    user = JSON.parse(params.get('user') ?? '');
  } catch {
    throw new InvalidInitDataError();
  }
  if (typeof user !== 'object' || user === null) throw new InvalidInitDataError();
  const u = user as Record<string, unknown>;
  if (typeof u.id !== 'number' || !Number.isSafeInteger(u.id)) throw new InvalidInitDataError();

  return {
    telegramId: String(u.id),
    firstName: typeof u.first_name === 'string' ? u.first_name : '',
    ...(typeof u.username === 'string' ? { username: u.username } : {}),
    ...(typeof u.language_code === 'string' ? { languageCode: u.language_code } : {}),
  };
}
