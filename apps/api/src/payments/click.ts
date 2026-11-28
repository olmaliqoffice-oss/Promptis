import { createHash, timingSafeEqual } from 'node:crypto';
import type { Config } from '../config';
import type { PaidResult, Payment, PaymentsService } from './payments.service';
import { isUuid } from './payments.service';

const md5 = (s: string) => createHash('md5').update(s).digest('hex');

export function clickPayUrl(config: Config, p: Pick<Payment, 'id' | 'amount'>, returnUrl: string): string {
  const q = new URLSearchParams({
    service_id: config.payments.clickServiceId ?? '',
    merchant_id: config.payments.clickMerchantId ?? '',
    amount: String(p.amount),
    transaction_param: p.id,
    return_url: returnUrl,
  });
  return `https://my.click.uz/services/pay?${q.toString()}`;
}

type Form = Record<string, string | undefined>;

export function clickSign(secret: string, f: Form): string {
  const parts =
    f.action === '1'
      ? [f.click_trans_id, f.service_id, secret, f.merchant_trans_id, f.merchant_prepare_id, f.amount, f.action, f.sign_time]
      : [f.click_trans_id, f.service_id, secret, f.merchant_trans_id, f.amount, f.action, f.sign_time];
  return md5(parts.map((x) => x ?? '').join(''));
}

function safeEq(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/** Click SHOP-API: action 0 = prepare, 1 = complete. Always answers with HTTP 200 and an `error` code. */
export async function handleClick(svc: PaymentsService, config: Config, f: Form): Promise<Record<string, unknown>> {
  let paid: PaidResult | undefined;
  const base = { click_trans_id: f.click_trans_id, merchant_trans_id: f.merchant_trans_id };
  const fail = (error: number, error_note: string) => ({ ...base, error, error_note });
  const secret = config.payments.clickSecretKey;
  if (!secret || f.service_id !== config.payments.clickServiceId) return fail(-1, 'SIGN CHECK FAILED!');
  if (!f.sign_string || !safeEq(clickSign(secret, f), f.sign_string)) return fail(-1, 'SIGN CHECK FAILED!');
  if (f.action !== '0' && f.action !== '1') return fail(-3, 'Action not found');
  const id = f.merchant_trans_id ?? '';
  if (!isUuid(id) || !f.click_trans_id) return fail(-5, 'User does not exist');

  const body = await svc.db_.transaction(async (tx) => {
    const p = await svc.lockPayment(tx, id);
    if (!p || p.provider !== 'click') return fail(-5, 'User does not exist');
    if (Number(f.amount) !== p.amount) return fail(-2, 'Incorrect parameter amount');
    if (f.action === '0') {
      if (p.status === 'paid') return fail(-4, 'Already paid');
      if (p.status !== 'pending') return fail(-9, 'Transaction cancelled');
      await svc.updatePending(tx, p, { meta: { click: { transId: f.click_trans_id, prepared: true } } });
      return { ...base, merchant_prepare_id: p.id, error: 0, error_note: 'Success' };
    }
    // complete
    if (f.merchant_prepare_id !== p.id) return fail(-6, 'Transaction does not exist');
    if (Number(f.error ?? 0) < 0) {
      await svc.markFailed(p.id, { click: { error: f.error } }, tx);
      return fail(-9, 'Transaction cancelled');
    }
    if (p.status === 'failed') return fail(-9, 'Transaction cancelled');
    const r = await svc.markPaidIn(tx, p.id, { externalId: `click:${f.click_trans_id}`, expect: { amount: p.amount, currency: 'UZS' } });
    paid = r;
    return { ...base, merchant_confirm_id: p.id, error: 0, error_note: r.newlyPaid ? 'Success' : 'Already paid' };
  });
  if (paid) await svc.afterPaid(paid);
  return body;
}
