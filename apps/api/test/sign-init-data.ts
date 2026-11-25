import { createHmac } from 'node:crypto';

/** Builds a valid Telegram Mini App initData string for tests. Object values are JSON-encoded. */
export function signInitData(fields: Record<string, unknown>, botToken: string): string {
  const entries = Object.entries(fields).map(
    ([k, v]) => [k, typeof v === 'string' ? v : typeof v === 'object' ? JSON.stringify(v) : String(v)] as [string, string],
  );
  const dataCheckString = entries
    .map(([k, v]) => `${k}=${v}`)
    .sort()
    .join('\n');
  const secret = createHmac('sha256', 'WebAppData').update(botToken).digest();
  const hash = createHmac('sha256', secret).update(dataCheckString).digest('hex');
  const params = new URLSearchParams(entries);
  params.set('hash', hash);
  return params.toString();
}
