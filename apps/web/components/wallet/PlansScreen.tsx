'use client';

import { useState } from 'react';
import { ApiError } from '../../lib/api';
import { formatDate, formatNumber } from '../../lib/format';
import { useLocale, useT } from '../../lib/i18n';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { AppHeader, Button, EmptyState, Icon, SkeletonList, useToast } from '../ui';
import { defaultProvider, startCheckout, usableProviders, waitForPayment } from './checkout';
import type { Billing, PlanDTO, PlansResponse, Provider } from './types';

/** /wallet/plans — Tariflar: monthly/yearly toggle, plan cards, checkout. */
export function PlansScreen() {
  const t = useT();
  const locale = useLocale();
  const toast = useToast();
  const session = useSession();
  const plans = useApi<PlansResponse>('/wallet/plans');
  const [billing, setBilling] = useState<Billing>('monthly');
  const [provider, setProvider] = useState<Provider | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const data = plans.data;
  const usable = usableProviders(data?.providers ?? [], session.inTelegram);
  const active = provider ?? defaultProvider(data?.providers ?? [], session.inTelegram);
  const n = (v: number) => formatNumber(locale, v);

  async function choose(plan: PlanDTO) {
    if (session.status !== 'authed') return void session.loginDev();
    if (!active) return void toast.error(t('wallet.credits.unavailable'));
    setBusyId(plan.id);
    try {
      const { outcome, payment } = await startCheckout(session.authedFetch, { planId: plan.id, billing }, active);
      let paid = outcome === 'paid';
      if (outcome === 'pending') paid = (await waitForPayment(session.authedFetch, payment.id)) === 'paid';
      if (paid) {
        toast.success(t('wallet.plans.success', { name: plan.name }));
        void session.refresh();
        void plans.reload();
      } else if (outcome === 'cancelled') toast.show(t('wallet.credits.cancelled'));
      else if (outcome === 'failed') toast.error(t('wallet.credits.failed'));
    } catch (e) {
      toast.error(e instanceof ApiError && e.code === 'PROVIDER_DISABLED' ? t('wallet.credits.unavailable') : t('common.error'));
    } finally {
      setBusyId(null);
    }
  }

  function price(plan: PlanDTO): { main: string; note?: string } {
    if (plan.free) return { main: t('wallet.plans.priceUzs', { n: 0 }) };
    const stars = active === 'stars';
    if (billing === 'monthly') {
      return { main: stars ? t('wallet.plans.priceStars', { n: n(plan.monthly.priceStars) }) : t('wallet.plans.priceUzs', { n: n(plan.monthly.priceUzs) }) };
    }
    return {
      main: stars ? t('wallet.plans.priceStars', { n: n(plan.yearly.perMonthStars) }) : t('wallet.plans.priceUzs', { n: n(plan.yearly.perMonthUzs) }),
      note: t('wallet.plans.billedYearly', { n: stars ? `★ ${n(plan.yearly.totalStars)}` : t('wallet.plans.priceUzs', { n: n(plan.yearly.totalUzs) }) }),
    };
  }

  return (
    <>
      <AppHeader variant="page" title={t('wallet.plans.title')} backHref="/wallet" />
      <div className="flex flex-col w-full px-5 pb-16 pt-2">
        <div className="mb-6 text-center">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container-high text-on-surface-variant font-caption text-caption mb-3">
            <Icon name="workspace_premium" fill className="text-[14px]" />
            {t('wallet.plans.badge')}
          </span>
          <h2 className="font-title-lg text-title-lg text-on-surface tracking-tight mb-1">{t('wallet.plans.heading')}</h2>
          <p className="font-body-default text-small text-on-surface-variant max-w-[280px] mx-auto">{t('wallet.plans.sub')}</p>
        </div>

        <div className="flex justify-center mb-6">
          <div role="tablist" className="bg-surface-container p-1 rounded-2xl flex items-center shadow-[0_1px_2px_rgba(31,27,22,0.06)]">
            {(['monthly', 'yearly'] as const).map((b) => (
              <button
                key={b}
                type="button"
                role="tab"
                aria-selected={billing === b}
                onClick={() => setBilling(b)}
                className={`px-5 min-h-10 py-2.5 rounded-xl font-small-bold text-small-bold transition-all flex items-center gap-1.5 ${billing === b ? 'bg-primary-container text-on-primary-container shadow-sm' : 'text-on-surface-variant'}`}
              >
                {b === 'monthly' ? t('wallet.plans.monthly') : t('wallet.plans.yearly')}
                {b === 'yearly' && <span className="px-1.5 py-0.5 rounded-md bg-error-container text-on-error-container font-caption text-[10px] font-bold tracking-wider">-20%</span>}
              </button>
            ))}
          </div>
        </div>

        {usable.length > 1 && (
          <div className="flex gap-2 flex-wrap justify-center mb-6" role="radiogroup" aria-label={t('wallet.credits.method')}>
            {usable.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={active === p.id}
                onClick={() => setProvider(p.id)}
                className={`h-9 px-4 rounded-full font-small-bold ${active === p.id ? 'bg-on-surface text-surface' : 'bg-surface-container-lowest text-on-surface-variant shadow-[0_1px_2px_rgba(31,27,22,0.06)]'}`}
              >
                {t(`wallet.provider.${p.id}`)}
              </button>
            ))}
          </div>
        )}

        {plans.loading ? (
          <SkeletonList />
        ) : plans.error ? (
          <EmptyState icon="error" title={t('common.error')} action={<Button onClick={() => void plans.reload()}>{t('common.retry')}</Button>} />
        ) : !data || data.items.length === 0 ? (
          <EmptyState icon="workspace_premium" title={t('wallet.plans.empty')} />
        ) : (
          <div className="flex flex-col gap-5">
            {data.items.map((plan) => {
              const current = data.current?.slug === plan.slug;
              const p = price(plan);
              return (
                <article
                  key={plan.id}
                  aria-label={plan.name}
                  className={`bg-surface-container-lowest rounded-[20px] p-6 relative flex flex-col ${plan.popular ? 'ring-2 ring-primary shadow-[0_8px_24px_rgba(31,27,22,0.08)]' : 'shadow-[0_1px_2px_rgba(31,27,22,0.06)]'}`}
                >
                  {plan.popular && (
                    <span className="absolute -top-3.5 right-6 bg-primary text-on-primary px-3 py-1 rounded-full font-caption text-caption shadow-sm flex items-center gap-1 font-bold">
                      <Icon name="star" fill className="text-[14px]" />
                      {t('wallet.plans.popular')}
                    </span>
                  )}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      {plan.tagline && <span className={`font-caption text-caption uppercase tracking-wider font-bold ${plan.popular || !plan.free ? 'text-primary' : 'text-on-surface-variant'}`}>{plan.tagline}</span>}
                      <h3 className="font-title-md text-title-md text-on-surface mt-0.5">{plan.name}</h3>
                    </div>
                    {current && <span className="px-3 py-1 rounded-full bg-surface-container text-on-surface font-small-bold text-small">{t('wallet.plans.current')}</span>}
                  </div>
                  <div className="mb-5">
                    <div className="flex items-baseline gap-1">
                      <span className="font-title-lg text-title-lg text-on-surface font-bold">{p.main}</span>
                      <span className="font-small text-small text-on-surface-variant">{t('wallet.plans.perMonth')}</span>
                    </div>
                    {p.note && <p className="font-caption text-caption text-on-surface-variant mt-1">{p.note}</p>}
                    {current && data.current?.periodEnd && <p className="font-caption text-caption text-on-surface-variant mt-1">{t('wallet.plans.until', { date: formatDate(locale, data.current.periodEnd) })}</p>}
                  </div>
                  <ul className="space-y-3 mb-6">
                    {plan.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-3">
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${plan.popular ? 'bg-primary-container' : plan.free ? 'bg-surface-container' : 'bg-primary-container/30'} text-on-surface`}>
                          <Icon name="check" className="text-[14px]" />
                        </span>
                        <span className="font-body-default text-body-default text-on-surface">{perk}</span>
                      </li>
                    ))}
                  </ul>
                  {current || plan.free ? (
                    <Button variant="secondary" block disabled>
                      {t('wallet.plans.active')}
                    </Button>
                  ) : (
                    <Button variant={plan.popular ? 'primary' : 'secondary'} block loading={busyId === plan.id} disabled={busyId !== null} onClick={() => void choose(plan)}>
                      {t('wallet.plans.choose')}
                    </Button>
                  )}
                </article>
              );
            })}
          </div>
        )}

        <p className="mt-8 text-center px-4 font-caption text-caption text-on-surface-variant">
          {t('wallet.plans.supportPre')} <a className="text-primary underline font-medium inline-block py-3 px-1" href={`/${locale}/help`}>{t('wallet.plans.supportLink')}</a> {t('wallet.plans.supportPost')}
        </p>
      </div>
    </>
  );
}
