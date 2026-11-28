import { timingSafeEqual } from 'node:crypto';
import type { Config } from '../config';
import type { PaidResult, Payment, PaymentsService } from './payments.service';
import { isUuid } from './payments.service';

/** Payme amounts are in tiyin (1 so'm = 100 tiyin). */
const TIYIN = 100;
const TIMEOUT_MS = 12 * 3600 * 1000;

export function paymePayUrl(config: Config, p: Pick<Payment, 'id' | 'amount'>, returnUrl: string): string {
  const raw = `m=${config.payments.paymeMerchantId ?? ''};ac.order_id=${p.id};a=${p.amount * TIYIN};c=${returnUrl}`;
  return `https://checkout.paycom.uz/${Buffer.from(raw).toString('base64')}`;
}

interface Rpc {
  id?: unknown;
  method?: string;
  params?: { id?: string; time?: number; amount?: number; account?: { order_id?: string }; reason?: number };
}
interface PaymeTx {
  id: string;
  time: number;
  state: 1 | 2 | -1 | -2;
  create_time: number;
  perform_time: number;
  cancel_time: number;
  reason: number | null;
}

class RpcError extends Error {
  constructor(readonly code: number, message: string) {
    super(message);
  }
}
const ERR = {
  auth: () => new RpcError(-32504, 'Insufficient privilege'),
  order: () => new RpcError(-31050, 'Order not found'),
  amount: () => new RpcError(-31001, 'Incorrect amount'),
  perform: () => new RpcError(-31008, 'Unable to perform operation'),
  tx: () => new RpcError(-31003, 'Transaction not found'),
  cancel: () => new RpcError(-31007, 'Unable to cancel: order already completed'),
  method: () => new RpcError(-32601, 'Method not found'),
};

export function paymeAuthOk(config: Config, header: string | undefined): boolean {
  const key = config.payments.paymeSecretKey;
  if (!key || !header?.startsWith('Basic ')) return false;
  const given = Buffer.from(header.slice(6), 'base64').toString();
  const want = `Paycom:${key}`;
  const a = Buffer.from(given);
  const b = Buffer.from(want);
  return a.length === b.length && timingSafeEqual(a, b);
}

const txOf = (p: Payment): PaymeTx | undefined => (p.meta as { payme?: PaymeTx }).payme;

/** Payme Merchant API (JSON-RPC). Errors are HTTP 200 with an `error` object, per the spec. */
export async function handlePayme(svc: PaymentsService, config: Config, authHeader: string | undefined, rpc: Rpc): Promise<Record<string, unknown>> {
  const id = rpc.id ?? null;
  if (!paymeAuthOk(config, authHeader)) return { id, error: { code: -32504, message: 'Insufficient privilege' } };
  let paid: PaidResult | undefined;
  try {
    const result = await svc.db_.transaction(async (tx) => {
      const params = rpc.params ?? {};
      const byOrder = async () => {
        const orderId = params.account?.order_id;
        const p = isUuid(orderId) ? await svc.lockPayment(tx, orderId) : undefined;
        if (!p || p.provider !== 'payme') throw ERR.order();
        return p;
      };
      const byTx = async () => {
        const p = params.id ? await svc.lockByExternalId(tx, `payme:${params.id}`) : undefined;
        const t = p && txOf(p);
        if (!p || !t) throw ERR.tx();
        return { p, t };
      };
      const checkAmount = (p: Payment) => {
        if (params.amount !== p.amount * TIYIN) throw ERR.amount();
      };
      const now = Date.now();

      switch (rpc.method) {
        case 'CheckPerformTransaction': {
          const p = await byOrder();
          if (p.status !== 'pending') throw ERR.perform();
          checkAmount(p);
          return { allow: true };
        }
        case 'CreateTransaction': {
          const p = await byOrder();
          const existing = txOf(p);
          if (existing) {
            if (existing.id !== params.id) throw ERR.perform(); // another Payme transaction already holds the order
            if (existing.state === 1 && now - existing.create_time > TIMEOUT_MS) {
              await svc.markFailed(p.id, { payme: { ...existing, state: -1, cancel_time: now, reason: 4 } }, tx);
              throw ERR.perform();
            }
            if (existing.state !== 1) throw ERR.perform();
            return { create_time: existing.create_time, transaction: p.id, state: 1 };
          }
          if (p.status !== 'pending') throw ERR.perform();
          checkAmount(p);
          const t: PaymeTx = { id: params.id!, time: params.time ?? now, state: 1, create_time: now, perform_time: 0, cancel_time: 0, reason: null };
          await svc.updatePending(tx, p, { externalId: `payme:${t.id}`, meta: { payme: t } });
          return { create_time: t.create_time, transaction: p.id, state: 1 };
        }
        case 'PerformTransaction': {
          const { p, t } = await byTx();
          if (t.state === 2) return { transaction: p.id, perform_time: t.perform_time, state: 2 };
          if (t.state !== 1) throw ERR.perform();
          if (now - t.create_time > TIMEOUT_MS) {
            await svc.markFailed(p.id, { payme: { ...t, state: -1, cancel_time: now, reason: 4 } }, tx);
            throw ERR.perform();
          }
          const done: PaymeTx = { ...t, state: 2, perform_time: now };
          paid = await svc.markPaidIn(tx, p.id, { metaPatch: { payme: done } });
          return { transaction: p.id, perform_time: now, state: 2 };
        }
        case 'CancelTransaction': {
          const { p, t } = await byTx();
          if (t.state === -1 || t.state === -2) return { transaction: p.id, cancel_time: t.cancel_time, state: t.state };
          if (t.state === 2) throw ERR.cancel(); // credits already granted: refunds go through support
          const cancelled: PaymeTx = { ...t, state: -1, cancel_time: now, reason: params.reason ?? null };
          await svc.markFailed(p.id, { payme: cancelled }, tx);
          return { transaction: p.id, cancel_time: now, state: -1 };
        }
        case 'CheckTransaction': {
          const { p, t } = await byTx();
          return { create_time: t.create_time, perform_time: t.perform_time, cancel_time: t.cancel_time, transaction: p.id, state: t.state, reason: t.reason };
        }
        case 'GetStatement':
          return { transactions: [] };
        default:
          throw ERR.method();
      }
    });
    if (paid) await svc.afterPaid(paid);
    return { id, result };
  } catch (e) {
    if (e instanceof RpcError) return { id, error: { code: e.code, message: e.message } };
    throw e;
  }
}
