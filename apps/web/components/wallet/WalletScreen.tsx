'use client';

import type { Locale } from '@promtis/core';
import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { ApiError } from '../../lib/api';
import { formatDate, formatNumber } from '../../lib/format';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { AppHeader, Button, EmptyState, Icon, SkeletonList, useToast } from '../ui';
import { GuestGate } from './GuestGate';
import type { TransactionDTO, TransactionsResponse, WalletSummary } from './types';

type Filter = 'all' | 'in' | 'out';

const KIND_STYLE: Record<TransactionDTO['kind'], { icon: string; tile: string }> = {
  topup: { icon: 'payments', tile: 'bg-mint-tint text-mint' },
  bonus: { icon: 'redeem', tile: 'bg-mint-tint text-mint' },
  referral: { icon: 'group_add', tile: 'bg-mint-tint text-mint' },
  refund: { icon: 'undo', tile: 'bg-mint-tint text-mint' },
  subscription: { icon: 'workspace_premium', tile: 'bg-violet-tint text-violet' },
  video: { icon: 'movie', tile: 'bg-coral-tint text-coral' },
  prompt: { icon: 'auto_awesome', tile: 'bg-blue-tint text-blue' },
  assistant: { icon: 'chat_spark', tile: 'bg-violet-tint text-violet' },
  spend: { icon: 'remove_circle', tile: 'bg-surface-container text-on-surface-variant' },
};

/** "Bugun, 14:20" / "Kecha, 18:45" / "12 May, 10:15" */
export function formatTxDate(locale: Locale, iso: string, t: ReturnType<typeof useT>, now = new Date()): string {
  const d = new Date(iso);
  const time = d.toLocaleTimeString(locale === 'en' ? 'en-GB' : 'ru-RU', { hour: '2-digit', minute: '2-digit' });
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(now) - day(d)) / 86_400_000);
  if (diff === 0) return t('wallet.history.today', { time });
  if (diff === 1) return t('wallet.history.yesterday', { time });
  return `${formatDate(locale, d)}, ${time}`;
}

function TxRow({ tx }: { tx: TransactionDTO }) {
  const t = useT();
  const locale = useLocale();
  const style = tx.held ? { icon: 'hourglass_top', tile: 'bg-surface-container-high text-on-surface-variant animate-pulse' } : KIND_STYLE[tx.kind];
  const positive = tx.amount > 0;
  return (
    <li
      className={`flex items-center justify-between p-3.5 rounded-xl shadow-[0_1px_2px_rgba(31,27,22,0.04)] ${tx.held ? 'bg-surface-container-low opacity-75' : 'bg-surface-container-lowest'}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${style.tile}`}>
          <Icon name={style.icon} fill className="text-[22px]" />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="font-body-medium text-body-medium text-on-surface truncate">{tx.title}</span>
          <span className="font-caption text-caption text-on-surface-variant">
            {formatTxDate(locale, tx.createdAt, t)}
            {tx.held ? ` · ${t('wallet.history.held')}` : ''}
          </span>
        </div>
      </div>
      <span className={`shrink-0 font-code-label text-[14px] ${positive ? 'text-mint' : 'text-on-surface'}`}>
        {positive ? '+' : '−'}
        {formatNumber(locale, Math.abs(tx.amount))}
      </span>
    </li>
  );
}

function PromoForm({ onApplied }: { onApplied: () => void }) {
  const t = useT();
  const toast = useToast();
  const { authedFetch } = useSession();
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    try {
      const r = await authedFetch<{ bonus: number }>('/wallet/promo', { method: 'POST', body: { code } });
      toast.success(t('wallet.promo.success', { n: r.bonus }));
      setCode('');
      onApplied();
    } catch (err) {
      const key =
        err instanceof ApiError
          ? ({ PROMO_USED: 'wallet.promo.used', PROMO_EXPIRED: 'wallet.promo.expired', PROMO_EXHAUSTED: 'wallet.promo.exhausted' } as const)[err.code as 'PROMO_USED'] ?? 'wallet.promo.invalid'
          : 'common.error';
      toast.error(t(key));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2" aria-label={t('wallet.promo.title')}>
      <h2 className="font-section-heading text-section-heading text-on-surface">{t('wallet.promo.title')}</h2>
      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder={t('wallet.promo.placeholder')}
          maxLength={40}
          autoCapitalize="characters"
          className="flex-1 h-12 px-4 rounded-field bg-surface-container-lowest shadow-[0_1px_2px_rgba(31,27,22,0.06)] font-body-default text-body-default uppercase placeholder:normal-case outline-none focus:ring-2 focus:ring-primary"
        />
        <Button type="submit" size="md" variant="ink" loading={busy} disabled={!code.trim()}>
          {t('wallet.promo.apply')}
        </Button>
      </div>
    </form>
  );
}

function History() {
  const t = useT();
  const { authedFetch } = useSession();
  const [filter, setFilter] = useState<Filter>('all');
  const first = useApi<TransactionsResponse>(`/wallet/transactions?type=${filter}&limit=20`, { auth: true });
  const [more, setMore] = useState<TransactionDTO[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    setMore([]);
    setCursor(first.data?.nextCursor ?? null);
  }, [filter, first.data]);

  async function loadMore() {
    if (!cursor) return;
    setLoadingMore(true);
    try {
      const r = await authedFetch<TransactionsResponse>(`/wallet/transactions?type=${filter}&limit=20&before=${encodeURIComponent(cursor)}`);
      setMore((m) => [...m, ...r.items]);
      setCursor(r.nextCursor);
    } finally {
      setLoadingMore(false);
    }
  }

  const items = [...(first.data?.items ?? []), ...more];
  const tabs: { id: Filter; label: string }[] = [
    { id: 'all', label: t('wallet.history.all') },
    { id: 'in', label: t('wallet.history.in') },
    { id: 'out', label: t('wallet.history.out') },
  ];

  return (
    <section className="flex flex-col gap-3" aria-label={t('wallet.history.title')}>
      <h2 className="font-section-heading text-section-heading text-on-surface">{t('wallet.history.title')}</h2>
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filter === tab.id}
            onClick={() => setFilter(tab.id)}
            className={`h-8 px-4 rounded-full shrink-0 transition-all ${filter === tab.id ? 'bg-on-surface text-surface font-small-bold' : 'bg-surface text-on-surface-variant font-small shadow-[0_1px_2px_rgba(31,27,22,0.04)]'}`}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {first.loading ? (
        <SkeletonList />
      ) : first.error ? (
        <EmptyState icon="error" title={t('common.error')} action={<Button onClick={() => void first.reload()}>{t('common.retry')}</Button>} />
      ) : items.length === 0 ? (
        <EmptyState icon="receipt_long" title={t('wallet.history.empty')} description={t('wallet.history.emptyHint')} />
      ) : (
        <>
          <ul className="flex flex-col gap-2.5 mt-1">
            {items.map((tx) => (
              <TxRow key={tx.id} tx={tx} />
            ))}
          </ul>
          {cursor && (
            <Button variant="secondary" size="md" block loading={loadingMore} onClick={() => void loadMore()}>
              {t('wallet.history.more')}
            </Button>
          )}
        </>
      )}
    </section>
  );
}

function Summary() {
  const t = useT();
  const locale = useLocale();
  const summary = useApi<WalletSummary>('/wallet', { auth: true });
  const { balance: sessionBalance, refresh } = useSession();
  const b = summary.data?.balance ?? sessionBalance;
  const plan = summary.data?.plan;
  const n = (v: number) => formatNumber(locale, v);

  return (
    <>
      <div className="bg-[#FFF8D6] rounded-2xl p-5 shadow-[0_1px_2px_rgba(31,27,22,0.06)] flex flex-col gap-4 relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-primary-container/20 pointer-events-none" />
        <div className="flex flex-col gap-1">
          <span className="font-caption text-caption text-on-surface-variant uppercase tracking-wider">{t('wallet.balance.total')}</span>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-primary inline-block" />
            {b ? (
              <span className="font-title-lg text-title-lg text-on-surface" data-testid="balance-available">
                {n(b.available)}
              </span>
            ) : (
              <span className="h-8 w-16 rounded-md bg-surface-container animate-pulse" />
            )}
          </div>
          {b && (
            <p className="font-small text-small text-on-surface-variant">
              {t('wallet.balance.split', { cash: n(b.cash), bonus: n(b.bonus) })}
              {b.reserved > 0 ? ` · ${t('wallet.balance.reserved', { n: n(b.reserved) })}` : ''}
            </p>
          )}
          {plan?.subscriptionId && plan.periodEnd && (
            <p className="font-caption text-caption text-on-surface-variant">{t('wallet.balance.plan', { name: plan.name, date: formatDate(locale, plan.periodEnd) })}</p>
          )}
        </div>
        <div className="flex items-center gap-3 pt-1">
          <Link
            href={href(locale, '/wallet/credits')}
            className="flex-1 h-[52px] bg-primary-container text-on-primary-container font-small-bold rounded-2xl flex items-center justify-center gap-2 shadow-[0_1px_2px_rgba(31,27,22,0.06)] active:scale-98 transition-transform"
          >
            <Icon name="add_circle" className="text-[20px]" />
            {t('wallet.balance.buy')}
          </Link>
          <Link
            href={href(locale, '/wallet/plans')}
            className="flex-1 h-[52px] bg-surface text-on-surface font-small-bold rounded-2xl flex items-center justify-center gap-2 shadow-[0_1px_2px_rgba(31,27,22,0.06)] active:scale-98 transition-transform"
          >
            <Icon name="local_activity" className="text-[20px]" />
            {t('wallet.balance.plans')}
          </Link>
        </div>
      </div>
      <div className="flex items-center gap-2.5 px-4 py-3 bg-surface-container-low rounded-xl text-on-surface-variant">
        <Icon name="info" className="text-[20px] text-primary shrink-0" />
        <span className="font-small text-small">{t('wallet.info.creditValue')}</span>
      </div>
      <PromoForm
        onApplied={() => {
          void summary.reload();
          void refresh();
        }}
      />
    </>
  );
}

/** /wallet — Hamyon: balance split, quick actions, promo code, filtered history. */
export function WalletScreen() {
  const t = useT();
  return (
    <>
      <AppHeader variant="page" title={t('wallet.title')} backHref="/profile" />
      <div className="flex flex-col w-full px-5 py-4 gap-5">
        <GuestGate>
          <Summary />
          <History />
        </GuestGate>
      </div>
    </>
  );
}
