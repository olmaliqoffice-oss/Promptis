'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ApiError } from '../../lib/api';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { SignInGate } from '../profile/SignInGate';
import { AppHeader, Button, Chip, Icon, IconTile, Select, SkeletonList, TextField, useToast } from '../ui';
import { cn } from '../ui/cn';
import type { CreatorDto } from './types';

const shadow = 'shadow-[0_1px_2px_rgba(31,27,22,0.06)]';

function Form() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const toast = useToast();
  const { authedFetch, user, updateUser } = useSession();
  const me = useApi<{ creator: CreatorDto | null }>('/creator/me', { auth: true });
  const [name, setName] = useState(user?.displayName ?? '');
  const [country, setCountry] = useState<'UZ' | 'KZ'>('UZ');
  const [method, setMethod] = useState<'card' | 'kaspi'>('card');
  const [number, setNumber] = useState('');
  const [terms, setTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (me.data?.creator?.status === 'active') router.replace(href(locale, '/creator'));
  }, [me.data, router, locale]);

  const valid = name.trim().length >= 2 && number.replace(/\D/g, '').length >= 10 && terms;

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      await authedFetch('/creator/apply', { method: 'POST', body: { acceptTerms: true, displayName: name.trim(), country, payoutMethod: method, payoutNumber: number.trim() } });
      updateUser({ role: 'creator' });
      toast.success(t('creator.apply.done'));
      router.replace(href(locale, '/creator'));
    } catch (e) {
      setError(e instanceof ApiError && e.status === 400 ? t('creator.apply.invalid') : t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  if (me.loading) return <SkeletonList className="px-margin pt-4" rows={4} />;

  const perks = [
    { icon: 'payments', tint: 'mint', title: t('creator.apply.h1'), sub: t('creator.apply.h1Sub') },
    { icon: 'link', tint: 'blue', title: t('creator.apply.h2'), sub: t('creator.apply.h2Sub') },
    { icon: 'verified', tint: 'violet', title: t('creator.apply.h3'), sub: t('creator.apply.h3Sub') },
  ] as const;
  const steps = [
    [t('creator.apply.step1'), t('creator.apply.step1Sub')],
    [t('creator.apply.step2'), t('creator.apply.step2Sub')],
    [t('creator.apply.step3'), t('creator.apply.step3Sub')],
  ];

  return (
    <div className="px-margin pt-2 pb-32 flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        {perks.map((p) => (
          <div key={p.title} className={`bg-surface-container-lowest rounded-2xl p-4 flex items-start gap-3 ${shadow}`}>
            <IconTile icon={p.icon} tint={p.tint} />
            <div>
              <h3 className="font-body-medium text-body-medium text-on-surface">{p.title}</h3>
              <p className="font-small text-small text-on-surface-variant">{p.sub}</p>
            </div>
          </div>
        ))}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="font-section-heading text-section-heading text-on-surface">{t('creator.apply.steps')}</h2>
        <ol className="flex flex-col gap-2">
          {steps.map(([title, sub], i) => (
            <li key={title} className={`bg-surface-container-lowest rounded-2xl p-3 flex items-center gap-3 ${shadow}`}>
              <span className="w-8 h-8 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-small-bold text-small-bold flex items-center justify-center shrink-0">{i + 1}</span>
              <span>
                <span className="block font-small-bold text-small-bold text-on-surface">{title}</span>
                <span className="block font-caption text-caption text-on-surface-variant">{sub}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-4">
        <TextField label={t('creator.apply.name')} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder={t('creator.apply.namePh')} />
        <Select
          label={t('creator.apply.country')}
          value={country}
          onChange={(e) => {
            const c = e.target.value as 'UZ' | 'KZ';
            setCountry(c);
            if (c === 'UZ') setMethod('card');
          }}
          options={[
            { value: 'UZ', label: t('creator.apply.UZ') },
            { value: 'KZ', label: t('creator.apply.KZ') },
          ]}
        />
        <div className="flex flex-col gap-2">
          <span className="font-small-bold text-small-bold text-on-surface">{t('creator.apply.method')}</span>
          <div className="flex gap-2">
            <Chip selected={method === 'card'} onClick={() => setMethod('card')}>
              {t('creator.apply.card')}
            </Chip>
            {country === 'KZ' ? (
              <Chip selected={method === 'kaspi'} onClick={() => setMethod('kaspi')}>
                {t('creator.apply.kaspi')}
              </Chip>
            ) : null}
          </div>
        </div>
        <TextField label={t('creator.apply.number')} hint={t('creator.apply.numberHint')} inputMode="numeric" autoComplete="off" value={number} maxLength={25} onChange={(e) => setNumber(e.target.value)} icon="credit_card" />

        <button type="button" role="checkbox" aria-checked={terms} onClick={() => setTerms(!terms)} className="flex items-start gap-3 text-left min-h-10">
          <span className={cn('mt-0.5 w-6 h-6 shrink-0 rounded-md flex items-center justify-center', terms ? 'bg-on-surface text-on-primary' : 'border-[1.5px] border-muted')}>
            {terms ? <Icon name="check" className="text-[18px]" /> : null}
          </span>
          <span className="font-small text-small text-on-surface">{t('creator.apply.terms')}</span>
        </button>
        {error ? (
          <p role="alert" className="font-small text-small text-error">
            {error}
          </p>
        ) : null}
      </section>

      <div className="fixed bottom-0 inset-x-0 z-30 mx-auto w-full max-w-[480px] bg-surface/90 backdrop-blur-xl px-margin pt-3 pb-safe shadow-[0_-1px_8px_rgba(31,27,22,0.05)]">
        <Button block size="lg" loading={busy} disabled={!valid} onClick={() => void submit()}>
          {t('creator.apply.submit')}
        </Button>
      </div>
    </div>
  );
}

/** /creator/apply — Muallif bo'lish: perks, steps, one form (name, country, payout, terms). */
export function ApplyScreen() {
  const t = useT();
  return (
    <>
      <AppHeader variant="page" title={t('creator.apply.title')} backHref="/profile" />
      <SignInGate icon="storefront" titleKey="creator.guest">
        <Form />
      </SignInGate>
    </>
  );
}
