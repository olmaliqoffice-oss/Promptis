'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ApiError } from '../../lib/api';
import { formatNumber } from '../../lib/format';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { AppHeader, BottomSheet, Button, EmptyState, Icon, SkeletonList, useToast } from '../ui';
import { defaultProvider, startCheckout, usableProviders, waitForPayment } from './checkout';
import type { PackageDTO, PackagesResponse, Provider } from './types';

/** /wallet/credits — Kredit olish: package list, provider, pay, success sheet. */
export function CreditsScreen() {
  const t = useT();
  const locale = useLocale();
  const toast = useToast();
  const session = useSession();
  const params = useSearchParams();
  const pkgs = useApi<PackagesResponse>('/wallet/packages');
  const [picked, setPicked] = useState<string | null>(null);
  const [provider, setProvider] = useState<Provider | null>(null);
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [success, setSuccess] = useState<number | null>(null);
  const watched = useRef<string | null>(null);

  const items = pkgs.data?.items ?? [];
  const usable = usableProviders(pkgs.data?.providers ?? [], session.inTelegram);
  const selected: PackageDTO | undefined = items.find((p) => p.id === picked) ?? items.find((p) => p.badge) ?? items[0];
  const active = provider ?? defaultProvider(pkgs.data?.providers ?? [], session.inTelegram);
  const n = (v: number) => formatNumber(locale, v);

  // Returning from Click/Payme: ?payment=<id> → wait for the webhook.
  const returned = params.get('payment');
  useEffect(() => {
    if (!returned || session.status !== 'authed' || watched.current === returned) return;
    watched.current = returned;
    setWaiting(true);
    waitForPayment(session.authedFetch, returned)
      .then(async (status) => {
        if (status === 'paid') {
          const p = await session.authedFetch<{ credits: number; bonusCredits: number }>(`/wallet/payments/${returned}`);
          setSuccess(p.credits + p.bonusCredits);
          void session.refresh();
        } else if (status === 'failed') toast.error(t('wallet.credits.failed'));
      })
      .catch(() => toast.error(t('common.error')))
      .finally(() => setWaiting(false));
  }, [returned, session, t, toast]);

  async function pay() {
    if (!selected || !active) return;
    setBusy(true);
    try {
      const { outcome, payment } = await startCheckout(session.authedFetch, { packageId: selected.id }, active);
      if (outcome === 'paid') {
        setSuccess(payment.credits + payment.bonusCredits);
        void session.refresh();
      } else if (outcome === 'pending') {
        setWaiting(true);
        const status = await waitForPayment(session.authedFetch, payment.id);
        setWaiting(false);
        if (status === 'paid') {
          setSuccess(payment.credits + payment.bonusCredits);
          void session.refresh();
        } else if (status === 'failed') toast.error(t('wallet.credits.failed'));
      } else if (outcome === 'cancelled') toast.show(t('wallet.credits.cancelled'));
      else if (outcome === 'failed') toast.error(t('wallet.credits.failed'));
    } catch (e) {
      toast.error(e instanceof ApiError && e.code === 'PROVIDER_DISABLED' ? t('wallet.credits.unavailable') : t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  const price = (p: PackageDTO) => (active === 'stars' ? `★ ${n(p.priceStars)}` : t('wallet.plans.priceUzs', { n: n(p.priceUzs) }));
  const payLabel = !selected
    ? ''
    : active === 'stars'
      ? t('wallet.credits.payStars', { n: n(selected.priceStars) })
      : t('wallet.credits.payUzs', { n: n(selected.priceUzs) });

  return (
    <>
      <AppHeader variant="page" title={t('wallet.credits.title')} backHref="/wallet" />
      <div className="flex flex-col w-full px-5 pb-12 gap-6 relative">
        {pkgs.loading ? (
          <SkeletonList className="pt-4" />
        ) : pkgs.error ? (
          <EmptyState icon="error" title={t('common.error')} action={<Button onClick={() => void pkgs.reload()}>{t('common.retry')}</Button>} />
        ) : items.length === 0 ? (
          <EmptyState icon="inventory_2" title={t('wallet.credits.empty')} />
        ) : (
          <>
            <section className="flex flex-col gap-4 pt-2" aria-label={t('wallet.credits.choose')}>
              <div className="flex items-center justify-between">
                <h2 className="font-section-heading text-section-heading text-on-surface">{t('wallet.credits.choose')}</h2>
                <span className="font-caption text-caption text-on-surface-variant bg-surface-container px-2.5 py-1 rounded-full">{t('wallet.credits.instant')}</span>
              </div>
              <div role="radiogroup" aria-label={t('wallet.credits.choose')} className="flex flex-col gap-4">
                {items.map((p) => {
                  const on = p.id === selected?.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setPicked(p.id)}
                      className={`bg-surface-container-lowest rounded-xl p-4 relative shadow-[0_1px_2px_rgba(31,27,22,0.06)] flex items-center justify-between text-left active:scale-[0.98] transition-all ${on ? 'ring-2 ring-primary' : ''}`}
                    >
                      {p.badge && (
                        <span className={`absolute -top-3 right-4 text-on-error font-caption px-2.5 py-0.5 rounded-full shadow-sm ${p.bonusCredits > 0 ? 'bg-mint' : 'bg-coral'}`}>{p.badge}</span>
                      )}
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${on ? 'bg-primary-container/20 text-primary' : 'bg-surface-container text-on-surface'}`}>
                          <Icon name={p.bonusCredits > 0 ? 'workspace_premium' : 'bolt'} fill={on} className="text-[24px]" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-title-md text-title-md text-on-surface">
                            {t('wallet.credits.amount', { n: n(p.credits) })}
                            {p.bonusCredits > 0 && <span className="ml-2 font-small-bold text-small-bold text-mint-ink">{t('wallet.credits.bonus', { n: n(p.bonusCredits) })}</span>}
                          </span>
                          <span className="font-small text-small text-on-surface-variant">{t('wallet.credits.approx', { n: p.approxVideos })}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex flex-col items-end">
                          <span className="font-title-md text-title-md text-on-surface">{active ? price(p) : ''}</span>
                          <span className="font-caption text-caption text-on-surface-variant">{active === 'stars' ? t('wallet.credits.stars') : t('wallet.credits.uzs')}</span>
                        </div>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${on ? 'bg-primary text-on-primary-fixed' : 'border border-outline-variant'}`}>
                          {on && <Icon name="check" className="text-[16px]" />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {usable.length > 1 && (
              <section className="flex flex-col gap-2" aria-label={t('wallet.credits.method')}>
                <h3 className="font-small-bold text-small-bold text-on-surface">{t('wallet.credits.method')}</h3>
                <div className="flex gap-2 flex-wrap" role="radiogroup">
                  {usable.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      role="radio"
                      aria-checked={active === p.id}
                      onClick={() => setProvider(p.id)}
                      className={`h-10 px-4 rounded-full font-small-bold ${active === p.id ? 'bg-on-surface text-surface' : 'bg-surface-container-lowest text-on-surface-variant shadow-[0_1px_2px_rgba(31,27,22,0.06)]'}`}
                    >
                      {t(`wallet.provider.${p.id}`)}
                    </button>
                  ))}
                </div>
              </section>
            )}

            <div className="bg-surface-container-high rounded-xl p-4 flex items-start gap-4 text-on-surface-variant">
              <Icon name="info" className="text-[20px] text-on-surface mt-0.5" />
              <p className="font-small text-small leading-relaxed">{active === 'stars' ? t('wallet.credits.infoStars') : t('wallet.credits.infoWeb')}</p>
            </div>

            <div className="flex items-center justify-between px-2 py-1">
              <span className="font-small text-small text-on-surface-variant">{t('wallet.credits.question')}</span>
              <Link href={href(locale, '/help')} className="font-small-bold text-small-bold text-tertiary flex items-center gap-1 min-h-10">
                {t('wallet.credits.help')} <Icon name="open_in_new" className="text-[16px]" />
              </Link>
            </div>

            <div className="sticky bottom-0 pt-2 pb-safe bg-surface/85 backdrop-blur-md -mx-5 px-5 flex flex-col gap-2">
              {session.status !== 'authed' ? (
                <Button block onClick={() => void session.loginDev()}>
                  {t('common.signIn')}
                </Button>
              ) : !active ? (
                <p className="text-center font-small text-small text-on-surface-variant py-3">{t('wallet.credits.unavailable')}</p>
              ) : (
                <Button block loading={busy || waiting} onClick={() => void pay()}>
                  {waiting ? t('wallet.credits.waiting') : payLabel}
                </Button>
              )}
            </div>
          </>
        )}
      </div>

      <BottomSheet open={success !== null} onClose={() => setSuccess(null)} ariaLabel={t('wallet.credits.title')} showClose={false}>
        <div className="flex flex-col items-center text-center pb-4">
          <div className="w-20 h-20 rounded-full bg-mint-tint text-mint flex items-center justify-center mb-4 mt-2 shadow-[0_0_0_8px_#F1FDF8]">
            <Icon name="check_circle" fill className="text-[40px]" />
          </div>
          <h3 className="font-title-lg text-title-lg text-on-surface mb-2">{t('wallet.credits.successTitle', { n: n(success ?? 0) })}</h3>
          <p className="font-body-default text-body-default text-on-surface-variant mb-6">{t('wallet.credits.successBody')}</p>
          <Button block onClick={() => setSuccess(null)}>
            {t('common.continue')}
          </Button>
        </div>
      </BottomSheet>
    </>
  );
}
