'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';
import { ApiError } from '../../lib/api';
import { formatNumber } from '../../lib/format';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { Button, EmptyState, SkeletonList } from '../ui';

interface BuyDetail {
  id: string;
  slug: string | null;
  title: string;
  kind: string;
  priceCredits: number;
  me: { purchased: boolean } | null;
}

/** Xaridni tasdiqlash: price, balance, balance-after; POST /prompts/:id/purchase (idempotent). */
export function BuyScreen() {
  const { id } = useParams<{ id: string }>();
  const t = useT();
  const locale = useLocale();
  const session = useSession();
  const detail = useApi<BuyDetail>(`/prompts/${id}`);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<'funds' | 'other' | null>(null);
  const [done, setDone] = useState<{ owned: boolean } | null>(null);

  const d = detail.data;
  if (detail.loading) return <SkeletonList className="px-margin pt-4" />;
  if (!d) return <EmptyState icon="search_off" title={t('prompts.detail.notFound')} />;
  if (session.status !== 'authed' && session.status !== 'loading')
    return (
      <EmptyState
        icon="login"
        title={t('common.signInNeeded')}
        description={d.title}
        action={
          <Button icon="login" onClick={() => void session.loginDev().catch(() => {})}>
            {t('common.signIn')}
          </Button>
        }
      />
    );
  const promptHref = href(locale, `/prompts/${d.slug ?? d.id}`);
  const balance = session.balance?.available ?? 0;
  const after = balance - d.priceCredits;

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      const r = await session.authedFetch<{ alreadyOwned: boolean }>(`/prompts/${d!.id}/purchase`, { method: 'POST', body: {} });
      setDone({ owned: r.alreadyOwned });
      void session.refresh();
    } catch (e) {
      setError(e instanceof ApiError && (e.status === 402 || e.code === 'INSUFFICIENT_FUNDS') ? 'funds' : 'other');
    } finally {
      setBusy(false);
    }
  }

  if (done || d.me?.purchased)
    return (
      <div className="px-margin pt-8 flex flex-col gap-4 items-center text-center">
        <EmptyState
          icon="check_circle"
          title={done && !done.owned ? t('prompts.buy.success') : t('prompts.buy.owned')}
          description={d.title}
          action={
            <Link href={promptHref} className="inline-flex h-[52px] px-5 items-center rounded-[16px] bg-primary-container font-title-md text-body-medium">
              {t('prompts.buy.viewPrompt')}
            </Link>
          }
        />
      </div>
    );

  const row = (label: string, value: string, strong = false) => (
    <div className="flex justify-between items-center">
      <dt className="font-small text-small text-secondary">{label}</dt>
      <dd className={strong ? 'font-title-md text-title-md' : 'font-small-bold text-small-bold'}>{value}</dd>
    </div>
  );

  return (
    <div className="px-margin pt-4 pb-8 flex flex-col gap-5">
      <h1 className="font-title-lg text-title-lg text-on-secondary-fixed">{d.title}</h1>
      <dl className="rounded-2xl bg-surface-container-lowest border border-[#f0ece4] p-4 flex flex-col gap-3">
        {row(t('prompts.buy.price'), `${formatNumber(locale, d.priceCredits)} ${t('common.credit')}`, true)}
        {row(t('prompts.buy.balance'), `${formatNumber(locale, balance)} ${t('common.credit')}`)}
        {row(t('prompts.buy.after'), `${formatNumber(locale, Math.max(after, 0))} ${t('common.credit')}`)}
      </dl>
      <p className="font-caption text-caption text-secondary">{t('prompts.buy.note')}</p>
      {(error === 'funds' || after < 0) && (
        <div role="alert" className="rounded-2xl bg-[#FFF1EE] p-4 flex flex-col gap-3">
          <p className="font-small-bold text-small-bold">{t('prompts.buy.insufficient')}</p>
          <Link href={href(locale, '/wallet/credits')} className="inline-flex h-11 px-4 items-center self-start rounded-[14px] bg-on-secondary-fixed text-on-primary font-small-bold text-small-bold">
            {t('prompts.buy.topUp')}
          </Link>
        </div>
      )}
      {error === 'other' && (
        <p role="alert" className="font-small text-small text-error">
          {t('prompts.buy.error')}
        </p>
      )}
      <Button block size="lg" loading={busy} disabled={after < 0 && session.status === 'authed'} onClick={() => void confirm()}>
        {t('prompts.buy.confirm')}
      </Button>
    </div>
  );
}
