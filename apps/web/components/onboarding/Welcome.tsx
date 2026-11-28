'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { LOCALES, type Locale, type MessageKey } from '@promtis/core';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession, type Balance, type SessionUser } from '../../lib/session';
import { Button, Chip, Logo, StepHeader } from '../ui';
import { cn } from '../ui/cn';

export const PERSONAS = ['blogger', 'business', 'creator', 'curious'] as const;
export const NICHES = ['food', 'beauty', 'fashion', 'kids', 'education', 'business', 'sport', 'travel', 'home', 'other'] as const;
const LANG_NAMES: Record<Locale, string> = { 'uz-Latn': "O'zbekcha", 'uz-Cyrl': 'Ўзбекча', ru: 'Русский', en: 'English' };
const STEPS = ['lang', 'goal', 'gift'] as const;
type Step = 'splash' | (typeof STEPS)[number];

/** Splash → language → goal + niches → gift → home (design §5.1). */
export function Welcome() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const { status, authedFetch, updateUser, refresh } = useSession();
  const raw = params.get('step');
  const step: Step = (STEPS as readonly string[]).includes(raw ?? '') ? (raw as Step) : 'splash';
  const [persona, setPersona] = useState<string | null>(null);
  const [niches, setNiches] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [gift, setGift] = useState<{ bonus: number; balance: Balance } | null>(null);
  const completed = useRef(false);
  const authed = status === 'authed';

  const go = (s: Step, loc: Locale = locale) => router.replace(href(loc, s === 'splash' ? '/welcome' : `/welcome?step=${s}`));

  useEffect(() => {
    if (step !== 'splash') return;
    const id = setTimeout(() => go('lang'), 1400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    if (step !== 'gift' || completed.current || !authed) return;
    completed.current = true;
    authedFetch<{ user: SessionUser; balance: Balance; welcomeBonus: number }>('/me/onboarding/complete', { method: 'POST' })
      .then((r) => {
        setGift({ bonus: r.welcomeBonus, balance: r.balance });
        updateUser(r.user);
        void refresh();
      })
      .catch(() => setGift({ bonus: 0, balance: { cash: 0, bonus: 0, reserved: 0, available: 0 } }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, authed]);

  const pickLocale = async (loc: Locale) => {
    if (authed) await authedFetch('/me', { method: 'PATCH', body: { locale: loc } }).catch(() => {});
    go('lang', loc);
  };

  const saveGoal = async () => {
    setBusy(true);
    if (authed) await authedFetch('/me', { method: 'PATCH', body: { persona, niches } }).catch(() => {});
    setBusy(false);
    go('gift');
  };

  const toggleNiche = (n: string) => setNiches((cur) => (cur.includes(n) ? cur.filter((x) => x !== n) : [...cur, n]));

  if (step === 'splash')
    return (
      <main data-testid="splash" className="min-h-dvh flex flex-col items-center justify-center gap-4 bg-surface px-margin">
        <Logo />
        <p className="font-body-default text-secondary">{t('onboarding.splash.tagline')}</p>
      </main>
    );

  const n = STEPS.indexOf(step) + 1;
  return (
    <main className="min-h-dvh bg-surface px-margin pt-safe pb-8 flex flex-col gap-space-lg">
      <div className="pt-4">
        <StepHeader step={n} total={STEPS.length} label={t('onboarding.progress', { n, total: STEPS.length })} />
      </div>

      {step === 'lang' && (
        <section className="flex flex-col gap-space-md flex-1">
          <h1 className="font-title-lg text-title-lg text-on-surface">{t('onboarding.lang.title')}</h1>
          <p className="text-secondary">{t('onboarding.lang.subtitle')}</p>
          <div role="radiogroup" aria-label={t('onboarding.lang.group')} className="flex flex-col gap-space-sm">
            {LOCALES.map((l) => (
              <button
                key={l}
                role="radio"
                aria-checked={l === locale}
                onClick={() => void pickLocale(l)}
                className={cn(
                  'h-14 rounded-2xl px-4 text-left font-body-medium border',
                  l === locale ? 'border-primary bg-surface-container-high' : 'border-[#eee8df] bg-surface-container-lowest',
                )}
              >
                {LANG_NAMES[l]}
              </button>
            ))}
          </div>
          <div className="mt-auto">
            <Button block onClick={() => go('goal')}>{t('onboarding.next')}</Button>
          </div>
        </section>
      )}

      {step === 'goal' && (
        <section className="flex flex-col gap-space-md flex-1">
          <h1 className="font-title-lg text-title-lg text-on-surface">{t('onboarding.goal.title')}</h1>
          <div role="radiogroup" className="grid grid-cols-2 gap-space-sm">
            {PERSONAS.map((p) => (
              <button
                key={p}
                role="radio"
                aria-checked={persona === p}
                onClick={() => setPersona(p)}
                className={cn(
                  'rounded-2xl p-3 text-left border min-h-[88px]',
                  persona === p ? 'border-primary bg-surface-container-high' : 'border-[#eee8df] bg-surface-container-lowest',
                )}
              >
                <span className="block font-small-bold">{t(`onboarding.persona.${p}` as MessageKey)}</span>
                <span className="block text-small text-secondary">{t(`onboarding.persona.${p}Hint` as MessageKey)}</span>
              </button>
            ))}
          </div>
          <h2 className="font-section-heading text-section-heading">{t('onboarding.niches.title')}</h2>
          <div className="flex flex-wrap gap-2">
            {NICHES.map((k) => (
              <Chip key={k} selected={niches.includes(k)} onClick={() => toggleNiche(k)}>
                {t(`onboarding.niche.${k}` as MessageKey)}
              </Chip>
            ))}
          </div>
          <div className="mt-auto flex flex-col gap-2">
            <Button block disabled={busy || !persona} onClick={() => void saveGoal()}>{t('onboarding.next')}</Button>
            <Button block variant="ghost" onClick={() => go('gift')}>{t('onboarding.skip')}</Button>
          </div>
        </section>
      )}

      {step === 'gift' && (
        <section className="flex flex-col gap-space-md flex-1 items-center text-center">
          {authed && !gift ? (
            <p className="text-secondary mt-20">{t('common.loading')}</p>
          ) : (
            <>
              <div className="mt-10 text-[64px] leading-none" aria-hidden="true">🎁</div>
              {gift && gift.bonus > 0 ? (
                <>
                  <h1 className="font-title-lg text-title-lg" data-testid="gift-title">{t('onboarding.gift.title', { n: gift.bonus })}</h1>
                  <p className="text-secondary max-w-[300px]">{t('onboarding.gift.text')}</p>
                  <div className="rounded-2xl bg-surface-container-lowest border border-[#eee8df] px-5 py-3 w-full flex justify-between">
                    <span>{t('onboarding.gift.receipt')}</span>
                    <b>+{gift.bonus} {t('onboarding.gift.unit')}</b>
                  </div>
                  <div className="flex justify-between w-full px-2 text-secondary">
                    <span>{t('onboarding.gift.balance')}</span>
                    <b>{gift.balance.available}</b>
                  </div>
                </>
              ) : (
                <>
                  <h1 className="font-title-lg text-title-lg">{t('onboarding.gift.titleNone')}</h1>
                  <p className="text-secondary max-w-[300px]">{t('onboarding.gift.textNone')}</p>
                </>
              )}
              <div className="mt-auto w-full flex flex-col gap-2">
                <Button block onClick={() => router.replace(href(locale, '/create'))}>{t('onboarding.gift.create')}</Button>
                <Button block variant="ghost" onClick={() => router.replace(href(locale, '/'))}>{t('onboarding.gift.browse')}</Button>
              </div>
            </>
          )}
        </section>
      )}
    </main>
  );
}
