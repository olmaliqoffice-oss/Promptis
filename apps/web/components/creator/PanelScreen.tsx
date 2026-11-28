'use client';

import { useState } from 'react';
import { formatCompact, formatDate, formatNumber, formatRating } from '../../lib/format';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useApi } from '../../lib/useApi';
import { AppHeader, Button, ButtonLink, Card, Chip, EmptyState, Icon, Skeleton, useToast } from '../ui';
import { CreatorGate } from './CreatorGate';
import type { Earnings, MyPrompt, Period } from './types';

const STATUS_STYLE: Record<string, string> = {
  published: 'bg-mint-tint text-mint',
  review: 'bg-primary-fixed text-on-primary-fixed',
  needs_fix: 'bg-error-container text-on-error-container',
  rejected: 'bg-error-container text-on-error-container',
};
const KNOWN = new Set(['published', 'review', 'needs_fix', 'rejected', 'hidden', 'draft']);

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl p-3 flex flex-col gap-1 shadow-[0_1px_2px_rgba(31,27,22,0.06)]">
      <span className="font-caption text-caption text-on-surface-variant">{label}</span>
      <span className="font-title-md text-title-md text-on-surface">{value}</span>
      {sub ? <span className="font-caption text-caption text-on-surface-variant">{sub}</span> : null}
    </div>
  );
}

function Body() {
  const t = useT();
  const locale = useLocale();
  const toast = useToast();
  const [period, setPeriod] = useState<Period>('30d');
  const earn = useApi<Earnings>(`/creator/earnings?period=${period}`, { auth: true });
  const prompts = useApi<{ items: MyPrompt[] }>('/creator/prompts', { auth: true });
  const ref = useApi<{ link: string }>('/wallet/referral', { auth: true });
  const e = earn.data;
  const nf = (n: number) => formatNumber(locale, n);
  const max = Math.max(1, ...(e?.daily.map((d) => d.sales) ?? [0]));
  const daily = e?.daily ?? [];

  async function copy() {
    try {
      await navigator.clipboard.writeText(ref.data!.link);
      toast.success(t('common.copied'));
    } catch {
      toast.error(t('common.error'));
    }
  }

  return (
    <div className="px-margin pt-2 pb-8 flex flex-col gap-5">
      <div className="flex gap-2" role="group">
        {(['7d', '30d', 'all'] as const).map((p) => (
          <Chip key={p} selected={period === p} onClick={() => setPeriod(p)}>
            {t(`creator.period.${p}`)}
          </Chip>
        ))}
      </div>

      {earn.loading ? (
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : !e ? (
        <EmptyState icon="cloud_off" title={earn.error?.isNetwork ? t('common.offline') : t('common.error')} action={<Button onClick={() => void earn.reload()}>{t('common.retry')}</Button>} className="py-4" />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2">
            <Stat label={t('creator.sales')} value={nf(e.sales)} />
            <Stat label={t('creator.earned')} value={`● ${nf(e.earned)}`} sub={`${t('creator.available')}: ${nf(e.available)}`} />
            <Stat
              label={t('creator.pending')}
              value={`● ${nf(e.pending)}`}
              sub={e.nextAvailableAt ? t('creator.pendingNext', { date: formatDate(locale, e.nextAvailableAt) }) : undefined}
            />
          </div>

          <Card padding="md" className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-body-medium text-body-medium text-on-surface">{t('creator.chart')}</h3>
                <p className="font-caption text-caption text-on-surface-variant">{t('creator.chartSub', { n: daily.length })}</p>
              </div>
              <Icon name="bar_chart" className="text-on-surface-variant" />
            </div>
            <div className="flex items-end gap-[3px] h-28" role="img" aria-label={t('creator.chart')}>
              {daily.map((d) => (
                <div key={d.date} className="flex-1 flex flex-col items-center justify-end h-full gap-1 min-w-0" title={`${d.date}: ${d.sales}`}>
                  <div className="w-full rounded-t-md bg-primary-container" style={{ height: `${Math.max(d.sales > 0 ? 8 : 2, (d.sales / max) * 100)}%`, opacity: d.sales > 0 ? 1 : 0.35 }} />
                  {daily.length <= 7 ? <span className="font-caption text-[10px] text-on-surface-variant">{formatDate(locale, d.date, { weekday: 'narrow' })}</span> : null}
                </div>
              ))}
            </div>
          </Card>
        </>
      )}

      <Card padding="md" className="flex flex-col gap-2">
        <span className="font-code-label text-code-label text-on-surface-variant uppercase tracking-wider">{t('creator.refTitle')}</span>
        {ref.data ? (
          <>
            <div className="bg-surface-container-low rounded-xl px-3 py-2.5 flex items-center justify-between gap-2">
              <span className="font-code-preview text-code-preview text-on-surface truncate select-all">{ref.data.link}</span>
              <Icon name="link" className="text-on-surface-variant shrink-0" />
            </div>
            <Button variant="secondary" size="md" icon="content_copy" onClick={() => void copy()}>
              {t('common.copy')}
            </Button>
          </>
        ) : (
          <Skeleton className="h-10" />
        )}
      </Card>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-section-heading text-section-heading text-on-surface">{t('creator.myPrompts')}</h2>
          {prompts.data ? <span className="font-small text-small text-on-surface-variant">{t('creator.promptsCount', { n: prompts.data.items.length })}</span> : null}
        </div>
        {prompts.loading ? (
          <Skeleton className="h-20" />
        ) : !prompts.data ? (
          <EmptyState icon="cloud_off" title={t('common.error')} action={<Button onClick={() => void prompts.reload()}>{t('common.retry')}</Button>} className="py-4" />
        ) : prompts.data.items.length === 0 ? (
          <EmptyState icon="edit_note" title={t('creator.noPrompts')} description={t('creator.noPromptsHint')} className="py-4" />
        ) : (
          <ul className="flex flex-col gap-2">
            {prompts.data.items.map((p) => (
              <li key={p.id} className="bg-surface-container-lowest rounded-2xl p-4 flex flex-col gap-1 shadow-[0_1px_2px_rgba(31,27,22,0.06)]">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-body-medium text-body-medium text-on-surface">{p.title}</h3>
                  <span className={`shrink-0 px-2.5 py-0.5 rounded-full font-small-bold text-[11px] ${STATUS_STYLE[p.status] ?? 'bg-surface-container text-on-surface-variant'}`}>
                    {KNOWN.has(p.status) ? t(`creator.status.${p.status as 'published'}`) : p.status}
                  </span>
                </div>
                <p className="font-small text-small text-on-surface-variant">
                  {t('creator.views', { n: formatCompact(locale, p.views) })} · {t('creator.salesCount', { n: p.purchases })}
                  {p.ratingCount > 0 ? ` · ★ ${formatRating(locale, p.ratingAvg)}` : ''}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="grid grid-cols-2 gap-2">
        <ButtonLink href={href(locale, '/creator/payouts')} variant="secondary" icon="payments" size="lg">
          {t('creator.withdraw')}
        </ButtonLink>
        <ButtonLink href={href(locale, '/creator/prompts/new')} icon="add_circle" size="lg">
          {t('creator.post')}
        </ButtonLink>
      </div>
    </div>
  );
}

/** /creator — Muallif paneli: period chips, stats, daily sales, referral link, my prompts. */
export function PanelScreen() {
  const t = useT();
  return (
    <>
      <AppHeader variant="page" title={t('creator.title')} backHref="/profile" />
      <CreatorGate>{() => <Body />}</CreatorGate>
    </>
  );
}
