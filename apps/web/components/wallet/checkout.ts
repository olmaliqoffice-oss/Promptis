'use client';

import { ApiError, type ApiFetchOptions } from '../../lib/api';
import { getTelegramWebApp } from '../../lib/telegram';
import type { Billing, CheckoutResponse, PaymentDTO, Provider, ProviderInfo } from './types';

type Fetcher = <T>(path: string, options?: Omit<ApiFetchOptions, 'token'>) => Promise<T>;

interface InvoiceBridge {
  openInvoice?: (url: string, cb: (status: 'paid' | 'cancelled' | 'failed' | 'pending') => void) => void;
}

export type PayOutcome = 'paid' | 'redirected' | 'cancelled' | 'failed' | 'pending';

/** Provider to preselect: Stars inside Telegram, otherwise the first enabled web provider. */
export function defaultProvider(providers: ProviderInfo[], inTelegram: boolean): Provider | null {
  const on = (id: Provider) => providers.some((p) => p.id === id && p.enabled);
  if (inTelegram && on('stars')) return 'stars';
  for (const id of ['click', 'payme', 'test'] as const) if (on(id)) return id;
  return on('stars') ? 'stars' : null;
}

/** Providers the user can actually pay with here (Stars only works inside Telegram). */
export function usableProviders(providers: ProviderInfo[], inTelegram: boolean): ProviderInfo[] {
  return providers.filter((p) => p.enabled && (p.id !== 'stars' || inTelegram));
}

function openStarsInvoice(link: string): Promise<PayOutcome> {
  const bridge = getTelegramWebApp() as unknown as InvoiceBridge | null;
  if (!bridge?.openInvoice) {
    window.open(link, '_blank');
    return Promise.resolve('pending');
  }
  return new Promise((resolve) => bridge.openInvoice!(link, (s) => resolve(s === 'paid' ? 'paid' : s)));
}

/**
 * Starts a checkout for a package or plan with the chosen provider.
 * test → paid at once; stars → Telegram invoice; click/payme → redirect to the provider.
 * Throws ApiError from the API (PROVIDER_DISABLED, ...).
 */
export async function startCheckout(
  authedFetch: Fetcher,
  target: { packageId: string } | { planId: string; billing: Billing },
  provider: Provider,
): Promise<{ outcome: PayOutcome; payment: PaymentDTO }> {
  const res = await authedFetch<CheckoutResponse>('/wallet/checkout', { method: 'POST', body: { ...target, provider } });
  if (res.payment.status === 'paid') return { outcome: 'paid', payment: res.payment };
  if (res.invoiceLink) return { outcome: await openStarsInvoice(res.invoiceLink), payment: res.payment };
  if (res.payUrl) {
    window.location.href = res.payUrl;
    return { outcome: 'redirected', payment: res.payment };
  }
  return { outcome: 'pending', payment: res.payment };
}

/** Polls a payment until it is paid/failed (webhooks and Stars confirm asynchronously). */
export async function waitForPayment(authedFetch: Fetcher, id: string, tries = 15, delayMs = 2000): Promise<PaymentDTO['status'] | 'timeout'> {
  for (let i = 0; i < tries; i++) {
    try {
      const p = await authedFetch<PaymentDTO>(`/wallet/payments/${id}`);
      if (p.status !== 'pending') return p.status;
    } catch (e) {
      if (!(e instanceof ApiError) || e.isUnauthorized) throw e;
    }
    await new Promise((r) => setTimeout(r, delayMs));
  }
  return 'timeout';
}
