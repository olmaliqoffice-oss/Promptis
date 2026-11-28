'use client';

import { LOCALES, type Locale } from '@promtis/core';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ApiError } from '../../lib/api';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { AppHeader, BottomSheet, Button, EmptyState, Icon, SkeletonList, Toggle, useToast } from '../ui';
import { LOCALE_NAMES } from './locales';
import { SignInGate } from './SignInGate';
import type { NotifyCategory, SettingsDto } from './types';

const CATEGORIES: { id: NotifyCategory; icon: string }[] = [
  { id: 'video', icon: 'videocam' },
  { id: 'sales', icon: 'payments' },
  { id: 'comments', icon: 'chat' },
  { id: 'plan', icon: 'event_note' },
  { id: 'news', icon: 'campaign' },
];

const card = 'bg-surface-container-lowest rounded-xl shadow-[0_1px_2px_rgba(31,27,22,0.06)]';

function Body() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const toast = useToast();
  const { authedFetch, logout, updateUser } = useSession();
  const { data, loading, error, reload, mutate } = useApi<SettingsDto>('/settings', { auth: true });
  const [langOpen, setLangOpen] = useState(false);
  const [delOpen, setDelOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  if (loading) return <SkeletonList className="px-margin pt-4" rows={4} />;
  if (!data)
    return (
      <EmptyState icon="cloud_off" title={error?.isNetwork ? t('common.offline') : t('common.error')} action={<Button onClick={() => void reload()}>{t('common.retry')}</Button>} />
    );

  async function toggle(cat: NotifyCategory, on: boolean) {
    const prev = data!;
    mutate({ ...prev, notifications: { ...prev.notifications, [cat]: { inApp: on, telegram: on } } });
    try {
      mutate(await authedFetch<SettingsDto>('/settings', { method: 'PATCH', body: { notifications: { [cat]: { inApp: on, telegram: on } } } }));
    } catch {
      mutate(prev);
      toast.error(t('common.error'));
    }
  }

  async function pickLocale(next: Locale) {
    setLangOpen(false);
    if (next === locale) return;
    try {
      await authedFetch('/settings', { method: 'PATCH', body: { locale: next } });
      updateUser({ locale: next });
    } catch {
      /* the interface still switches; the server copy syncs next time */
    }
    router.push(href(next, '/settings'));
  }

  async function deleteAccount() {
    setBusy(true);
    try {
      await authedFetch('/settings/delete-account', { method: 'POST', body: { confirm: true } });
      logout();
      router.replace(href(locale));
    } catch (e) {
      setDelOpen(false);
      toast.error(e instanceof ApiError && e.code === 'PAYOUT_OPEN' ? t('profile.settings.deleteBlocked') : t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  const accountMeta = {
    telegram: { icon: 'send', name: 'Telegram', sub: t('profile.settings.telegramSub') },
    google: { icon: 'mail', name: 'Google', sub: t('profile.settings.googleSub') },
    email: { icon: 'alternate_email', name: 'Email', sub: t('profile.settings.emailSub') },
  } as const;

  return (
    <div className="px-margin pt-2 pb-8 flex flex-col gap-6">
      <section className={`${card} p-4 flex items-center justify-between gap-3`}>
        <div className="flex items-center gap-3">
          <Icon name="language" className="text-on-surface-variant" />
          <div>
            <h2 className="font-body-medium text-body-medium text-on-surface">{t('profile.settings.language')}</h2>
            <p className="font-small text-small text-on-surface-variant">{t('profile.settings.languageHint')}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setLangOpen(true)}
          className="min-h-10 px-3 rounded-full bg-surface-container flex items-center gap-1 font-small-bold text-small-bold text-on-surface"
        >
          {LOCALE_NAMES[locale]}
          <Icon name="expand_more" className="text-[18px]" />
        </button>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-section-heading text-section-heading text-on-surface">{t('profile.settings.notifications')}</h2>
        <div className={`${card} divide-y divide-line`}>
          {CATEGORIES.map(({ id, icon }) => {
            const n = data.notifications[id];
            return (
              <div key={id} className="flex items-center gap-3 px-4 min-h-14">
                <Icon name={icon} className="text-on-surface-variant" />
                <Toggle showLabel className="flex-1 min-h-14" label={t(`profile.settings.n.${id}`)} checked={n.inApp || n.telegram} onChange={(on) => void toggle(id, on)} />
              </div>
            );
          })}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-section-heading text-section-heading text-on-surface">{t('profile.settings.accounts')}</h2>
        <div className={`${card} divide-y divide-line`}>
          {data.accounts.map((a) => {
            const m = accountMeta[a.provider];
            return (
              <div key={a.provider} className="flex items-center justify-between gap-3 px-4 min-h-14">
                <span className="flex items-center gap-3">
                  <Icon name={m.icon} className="text-on-surface-variant" />
                  <span>
                    <span className="block font-body-medium text-body-medium text-on-surface">{m.name}</span>
                    <span className="block font-small text-small text-on-surface-variant">{m.sub}</span>
                  </span>
                </span>
                {a.connected ? (
                  <span className="px-3 py-1 rounded-full bg-mint-tint text-mint font-small-bold text-small">{t('profile.settings.connected')}</span>
                ) : (
                  <span className="px-3 py-1 rounded-full bg-surface-container text-on-surface-variant font-small text-small">{a.available ? t('profile.settings.connect') : t('profile.settings.soon')}</span>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className={`${card} divide-y divide-line`}>
        {(['privacy', 'terms'] as const).map((k) => (
          <div key={k} className="flex items-center justify-between px-4 min-h-14 text-on-surface">
            <span className="flex items-center gap-3">
              <Icon name={k === 'privacy' ? 'security' : 'description'} className="text-on-surface-variant" />
              <span className="font-body-medium text-body-medium">{t(`profile.settings.${k}`)}</span>
            </span>
            <span className="font-small text-small text-on-surface-variant">{t('profile.settings.soon')}</span>
          </div>
        ))}
      </section>

      <Button variant="secondary" block icon="delete" className="!text-error !border-error" onClick={() => setDelOpen(true)}>
        {t('profile.settings.delete')}
      </Button>

      <BottomSheet open={langOpen} onClose={() => setLangOpen(false)} title={t('profile.pickLanguage')}>
        <div className="flex flex-col pb-2">
          {LOCALES.map((l) => (
            <button key={l} type="button" onClick={() => void pickLocale(l)} className="flex items-center justify-between px-2 min-h-12 rounded-lg hover:bg-surface-container font-body-default text-body-default">
              {LOCALE_NAMES[l]}
              {l === locale ? <Icon name="check" className="text-primary" /> : null}
            </button>
          ))}
        </div>
      </BottomSheet>

      <BottomSheet open={delOpen} onClose={() => setDelOpen(false)} title={t('profile.settings.deleteTitle')}>
        <div className="flex flex-col gap-3 pb-2">
          <p className="font-body-default text-body-default text-on-surface-variant">{t('profile.settings.deleteBody')}</p>
          <Button variant="danger" block loading={busy} onClick={() => void deleteAccount()}>
            {t('profile.settings.deleteConfirm')}
          </Button>
          <Button variant="secondary" block onClick={() => setDelOpen(false)}>
            {t('common.cancel')}
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}

/** /settings — Sozlamalar: language, notification switches, linked accounts, delete account. */
export function SettingsScreen() {
  const t = useT();
  return (
    <>
      <AppHeader variant="page" title={t('profile.settings.title')} backHref="/profile" />
      <SignInGate icon="tune">
        <Body />
      </SignInGate>
    </>
  );
}
