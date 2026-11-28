'use client';

import { useEffect, useState } from 'react';
import { ApiError } from '../../lib/api';
import { formatCreditsAsUzs, formatDate, formatNumber } from '../../lib/format';
import { useLocale, useT } from '../../lib/i18n';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { AppHeader, BottomSheet, Button, Chip, EmptyState, Icon, SkeletonList, TextField, useToast } from '../ui';
import { CreatorGate } from './CreatorGate';
import type { CreatorDto, Payout, PayoutsResponse } from './types';

const shadow = 'shadow-[0_1px_2px_rgba(31,27,22,0.06)]';
const STATUS: Record<string, { key: 'requested' | 'approved' | 'paid' | 'rejected'; icon: string; cls: string }> = {
  requested: { key: 'requested', icon: 'schedule', cls: 'bg-primary-fixed text-on-primary-fixed' },
  approved: { key: 'approved', icon: 'task_alt', cls: 'bg-primary-fixed text-on-primary-fixed' },
  paid: { key: 'paid', icon: 'done_all', cls: 'bg-mint-tint text-mint' },
  rejected: { key: 'rejected', icon: 'close', cls: 'bg-error-container text-on-error-container' },
};

function Body({ creator }: { creator: CreatorDto }) {
  const t = useT();
  const locale = useLocale();
  const toast = useToast();
  const { authedFetch, refresh } = useSession();
  const { data, loading, error, reload } = useApi<PayoutsResponse>('/creator/payouts', { auth: true });
  const [amount, setAmount] = useState<string>('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [sheet, setSheet] = useState(false);
  const [method, setMethod] = useState<'card' | 'kaspi'>(creator.payoutMethod ?? 'card');
  const [number, setNumber] = useState('');
  const [savingCard, setSavingCard] = useState(false);
  const [cardErr, setCardErr] = useState<string | null>(null);

  useEffect(() => {
    if (data && amount === '') setAmount(String(data.available));
    // initialise once, when the first data arrives
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.available]);

  if (loading) return <SkeletonList className="px-margin pt-4" rows={4} />;
  if (!data)
    return (
      <EmptyState icon="cloud_off" title={error?.isNetwork ? t('common.offline') : t('common.error')} action={<Button onClick={() => void reload()}>{t('common.retry')}</Button>} />
    );

  const n = Math.floor(Number(amount) || 0);
  const nf = (v: number) => formatNumber(locale, v);
  const tooLow = n > 0 && n < data.min;
  const tooHigh = n > data.available;
  const canSend = !data.hasOpen && !!data.payout && n >= data.min && n <= data.available;

  async function send() {
    setBusy(true);
    setErr(null);
    try {
      await authedFetch('/creator/payouts', { method: 'POST', body: { amount: n } });
      toast.success(t('creator.pay.sent'));
      setAmount('');
      await reload();
      void refresh();
    } catch (e) {
      const code = e instanceof ApiError ? e.code : null;
      setErr(
        code === 'PAYOUT_MIN'
          ? t('creator.pay.errTooLow')
          : code === 'INSUFFICIENT_EARNINGS'
            ? t('creator.pay.errTooHigh')
            : code === 'PAYOUT_OPEN'
              ? t('creator.pay.errOpen')
              : code === 'PAYOUT_METHOD_REQUIRED'
                ? t('creator.pay.errNoCard')
                : t('common.error'),
      );
    } finally {
      setBusy(false);
    }
  }

  async function saveCard() {
    setSavingCard(true);
    setCardErr(null);
    try {
      await authedFetch('/creator/payout-method', { method: 'PATCH', body: { payoutMethod: method, payoutNumber: number.trim() } });
      toast.success(t('creator.pay.cardSaved'));
      setSheet(false);
      setNumber('');
      await reload();
    } catch (e) {
      setCardErr(e instanceof ApiError && e.status === 400 ? t('creator.apply.invalid') : t('common.error'));
    } finally {
      setSavingCard(false);
    }
  }

  const historyRow = (p: Payout) => {
    const s = STATUS[p.status] ?? STATUS.requested!;
    return (
      <li key={p.id} className={`bg-surface-container-lowest rounded-2xl p-4 flex items-center justify-between gap-3 ${shadow}`}>
        <div className="flex items-center gap-3 min-w-0">
          <span className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${s.cls}`}>
            <Icon name={s.icon} className="text-[18px]" />
          </span>
          <div className="min-w-0">
            <p className="font-body-medium text-body-medium text-on-surface">
              ● {nf(p.amount)} <span className="font-small text-small text-on-surface-variant">({t('creator.pay.uzs', { n: formatCreditsAsUzs(locale, p.amount) })})</span>
            </p>
            <p className="font-caption text-caption text-on-surface-variant truncate">
              {formatDate(locale, p.createdAt, { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
              {p.payout ? ` · ${p.payout.brand} ${p.payout.last4}` : ''}
            </p>
          </div>
        </div>
        <span className={`px-2.5 py-0.5 rounded-full font-small-bold text-[11px] shrink-0 ${s.cls}`}>{t(`creator.pay.${s.key}`)}</span>
      </li>
    );
  };

  return (
    <div className="px-margin pt-2 pb-8 flex flex-col gap-5">
      <div className={`bg-surface-container-lowest rounded-2xl p-5 flex flex-col gap-1 ${shadow}`}>
        <span className="font-small text-small text-on-surface-variant">{t('creator.pay.balance')}</span>
        <span className="font-title-lg text-title-lg text-on-surface">● {nf(data.available)}</span>
        <span className="font-small text-small text-on-surface-variant">{t('creator.pay.approx', { n: formatCreditsAsUzs(locale, data.available) })}</span>
      </div>

      <section className="flex flex-col gap-2">
        <TextField
          label={t('creator.pay.amount')}
          type="number"
          inputMode="numeric"
          min={0}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          error={tooHigh ? t('creator.pay.errTooHigh') : tooLow ? t('creator.pay.errTooLow') : undefined}
          hint={t('creator.pay.min', { n: nf(data.min), uzs: formatCreditsAsUzs(locale, data.min) })}
        />
        <div>
          <Chip onClick={() => setAmount(String(data.available))}>{t('creator.pay.all')}</Chip>
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="font-small-bold text-small-bold text-on-surface">{t('creator.pay.card')}</span>
          <button type="button" onClick={() => setSheet(true)} className="min-h-10 px-2 font-small-bold text-small-bold text-primary">
            {data.payout ? t('creator.pay.change') : t('creator.pay.addCard')}
          </button>
        </div>
        {data.payout ? (
          <div className={`bg-surface-container-lowest rounded-2xl p-4 flex items-center justify-between ${shadow}`}>
            <span className="flex items-center gap-3">
              <Icon name="credit_card" className="text-on-surface-variant" />
              <span>
                <span className="block font-body-medium text-body-medium text-on-surface">{data.payout.brand}</span>
                <span className="block font-small text-small text-on-surface-variant">•••• {data.payout.last4}</span>
              </span>
            </span>
            <Icon name="check_circle" fill className="text-mint" />
          </div>
        ) : (
          <Button variant="secondary" icon="add" onClick={() => setSheet(true)}>
            {t('creator.pay.addCard')}
          </Button>
        )}
      </section>

      <div className={`bg-surface-container-lowest rounded-2xl p-4 flex flex-col gap-2 ${shadow}`}>
        <div className="flex justify-between font-small text-small">
          <span className="text-on-surface-variant">{t('creator.pay.fee')}</span>
          <span className="font-small-bold text-small-bold text-on-surface">{t('creator.pay.feeValue')}</span>
        </div>
        <div className="flex justify-between font-small text-small">
          <span className="text-on-surface-variant">{t('creator.pay.receive')}</span>
          <span className="font-small-bold text-small-bold text-on-surface">{t('creator.pay.uzs', { n: formatCreditsAsUzs(locale, n > 0 ? n : 0) })}</span>
        </div>
      </div>

      <div className="flex items-start gap-2 bg-surface-container-low rounded-xl p-3 text-on-surface-variant">
        <Icon name="info" className="shrink-0" />
        <p className="font-small text-small">{t('creator.pay.note')}</p>
      </div>
      {data.hasOpen ? <p className="font-small text-small text-on-surface-variant">{t('creator.pay.errOpen')}</p> : null}
      {err ? (
        <p role="alert" className="font-small text-small text-error">
          {err}
        </p>
      ) : null}
      <Button block size="lg" iconAfter="arrow_forward" loading={busy} disabled={!canSend} onClick={() => void send()}>
        {t('creator.pay.submit')}
      </Button>

      <section className="flex flex-col gap-3">
        <h2 className="font-section-heading text-section-heading text-on-surface">{t('creator.pay.history')}</h2>
        {data.items.length === 0 ? <EmptyState icon="history" title={t('creator.pay.noHistory')} className="py-4" /> : <ul className="flex flex-col gap-2">{data.items.map(historyRow)}</ul>}
      </section>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title={t('creator.pay.card')}>
        <div className="flex flex-col gap-3 pb-2">
          {creator.country === 'KZ' ? (
            <div className="flex gap-2">
              <Chip selected={method === 'card'} onClick={() => setMethod('card')}>
                {t('creator.apply.card')}
              </Chip>
              <Chip selected={method === 'kaspi'} onClick={() => setMethod('kaspi')}>
                {t('creator.apply.kaspi')}
              </Chip>
            </div>
          ) : null}
          <TextField label={t('creator.apply.number')} hint={t('creator.apply.numberHint')} inputMode="numeric" autoComplete="off" maxLength={25} value={number} onChange={(e) => setNumber(e.target.value)} icon="credit_card" />
          {cardErr ? (
            <p role="alert" className="font-small text-small text-error">
              {cardErr}
            </p>
          ) : null}
          <Button block loading={savingCard} disabled={number.replace(/\D/g, '').length < 10} onClick={() => void saveCard()}>
            {t('creator.pay.save')}
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}

/** /creator/payouts — Pul yechish: balance, amount, card, summary, request history. */
export function PayoutsScreen() {
  const t = useT();
  return (
    <>
      <AppHeader variant="page" title={t('creator.payouts.title')} backHref="/creator" />
      <CreatorGate>{(creator) => <Body creator={creator} />}</CreatorGate>
    </>
  );
}
