'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useLocale, useT } from '../../lib/i18n';
import { formatNumber } from '../../lib/format';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { AppHeader, Avatar, Button, Card, CreditPill, EmptyState, Icon, IconTile, SkeletonList, type Tint } from '../ui';
import { LOCALE_NAMES } from './locales';
import { SignInGate } from './SignInGate';
import type { ProfileSummary } from './types';

const shadow = 'shadow-[0_1px_2px_rgba(31,27,22,0.06)]';

function Tile({ to, icon, tint, title, sub }: { to: string; icon: string; tint: Tint; title: string; sub: string }) {
  return (
    <Card href={to} className="flex flex-col justify-between gap-3 min-h-[112px]">
      <IconTile icon={icon} tint={tint} />
      <div>
        <h3 className="font-body-medium text-body-medium text-on-surface">{title}</h3>
        <p className="font-caption text-caption text-on-surface-variant">{sub}</p>
      </div>
    </Card>
  );
}

function Row({ to, icon, label, aside }: { to: string; icon: string; label: string; aside?: ReactNode }) {
  return (
    <Link href={to} className="flex items-center justify-between px-4 min-h-[52px] hover:bg-surface-container-low transition-colors">
      <span className="flex items-center gap-3">
        <Icon name={icon} className="text-on-surface-variant" />
        <span className="font-body-medium text-body-medium text-on-surface">{label}</span>
      </span>
      <span className="flex items-center gap-2">
        {aside}
        <Icon name="chevron_right" className="text-on-surface-variant" />
      </span>
    </Link>
  );
}

function CreatorCard({ to, icon, title, sub }: { to: string; icon: string; title: string; sub: ReactNode }) {
  return (
    <Card href={to} className="flex items-center justify-between">
      <span className="flex items-center gap-3">
        <span className="w-12 h-12 rounded-xl bg-primary-container/30 text-on-primary-container flex items-center justify-center">
          <Icon name={icon} fill />
        </span>
        <span>
          <span className="block font-body-medium text-body-medium text-on-surface">{title}</span>
          <span className="block font-small text-small text-on-surface-variant">{sub}</span>
        </span>
      </span>
      <Icon name="chevron_right" className="text-on-surface-variant" />
    </Card>
  );
}

function Body() {
  const t = useT();
  const locale = useLocale();
  const { logout } = useSession();
  const { data, loading, error, reload } = useApi<ProfileSummary>('/profile', { auth: true });

  if (loading) return <SkeletonList className="px-margin pt-4" rows={4} />;
  if (!data)
    return (
      <EmptyState
        icon="cloud_off"
        title={error?.isNetwork ? t('common.offline') : t('common.error')}
        action={<Button onClick={() => void reload()}>{t('common.retry')}</Button>}
      />
    );

  const { user, stats, balance, creator } = data;
  const isCreator = creator?.status === 'active';
  const name = user.displayName || t('common.guest');
  const nf = (n: number) => formatNumber(locale, n);

  return (
    <div className="px-margin pt-2 pb-8 flex flex-col gap-gutter">
      <div className={`bg-surface-container-lowest rounded-xl p-5 flex flex-col items-center text-center relative overflow-hidden ${shadow}`}>
        <div className="absolute -top-12 -right-12 w-32 h-32 bg-primary-container/20 rounded-full blur-2xl pointer-events-none" />
        <div className="w-full flex justify-between items-center mb-2">
          <CreditPill value={balance.available} href={href(locale, '/wallet')} />
          <Link
            href={href(locale, '/settings')}
            aria-label={t('profile.settingsAria')}
            className="w-10 h-10 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container"
          >
            <Icon name="settings" />
          </Link>
        </div>
        <div className="mb-3 rounded-full p-[2px] bg-gradient-to-tr from-primary-container to-surface-variant">
          <Avatar src={user.avatarUrl} name={user.displayName} size={72} />
        </div>
        <h2 className="font-title-lg text-title-lg text-on-surface mb-1">{name}</h2>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-tertiary-container/60 text-on-tertiary-container font-small-bold text-small-bold">
          {isCreator ? t('profile.role.creator') : t('profile.role.user')}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-gutter">
        <Tile to={href(locale, '/profile/videos')} icon="movie" tint="coral" title={t('profile.videos.title')} sub={t('profile.videosCount', { n: stats.videos })} />
        <Tile to={href(locale, '/prompts')} icon="auto_stories" tint="blue" title={t('profile.prompts')} sub={t('profile.promptsCount', { n: stats.promptsTotal })} />
        <Tile to={href(locale, '/assistant')} icon="storefront" tint="violet" title={t('profile.brands')} sub={t('profile.brandsCount', { n: stats.brandProfiles })} />
        <Tile to={href(locale, '/assistant/plan')} icon="calendar_month" tint="mint" title={t('profile.plan')} sub={t('profile.planCount', { n: stats.planItemsUpcoming })} />
      </div>

      {isCreator && creator ? (
        <CreatorCard
          to={href(locale, '/creator')}
          icon="verified"
          title={t('profile.creatorPanel')}
          sub={
            <>
              {t('profile.creatorSales', { n: creator.salesThisMonth })} · <span className="text-on-surface font-small-bold">● {nf(creator.earnedThisMonth)}</span>
            </>
          }
        />
      ) : (
        <CreatorCard to={href(locale, '/creator/apply')} icon="storefront" title={t('profile.becomeCreator')} sub={t('profile.becomeCreatorSub')} />
      )}

      <div className={`bg-surface-container-lowest rounded-xl overflow-hidden flex flex-col divide-y divide-line ${shadow}`}>
        <Row to={href(locale, '/wallet')} icon="account_balance_wallet" label={t('profile.wallet')} aside={<span className="font-small-bold text-small-bold text-on-surface">● {nf(balance.available)}</span>} />
        <Row to={href(locale, '/wallet/plans')} icon="workspace_premium" label={t('profile.plans')} />
        <Row to={href(locale, '/profile/invite')} icon="card_giftcard" label={t('profile.invite')} />
        <Row to={href(locale, '/notifications')} icon="notifications" label={t('profile.notifications')} />
        <Row to={href(locale, '/settings')} icon="language" label={t('profile.language', { lang: LOCALE_NAMES[locale] })} />
        <Row to={href(locale, '/settings')} icon="tune" label={t('profile.settings.title')} />
        <Row to={href(locale, '/help')} icon="help" label={t('profile.help.title')} />
      </div>

      <Button variant="secondary" block icon="logout" onClick={() => logout()}>
        {t('profile.logout')}
      </Button>

      <div className="flex flex-col items-center pt-2 pb-4">
        <div className="flex items-center gap-1.5 mb-1">
          <div className="w-5 h-5 rounded bg-primary-container flex items-center justify-center text-on-primary-container font-bold text-xs">P</div>
          <span className="font-small-bold text-small-bold text-on-surface">{t('common.brand')}</span>
        </div>
        <p className="font-caption text-caption text-on-surface-variant">{t('profile.version')}</p>
      </div>
    </div>
  );
}

/** /profile (tab root): header card, four tiles, creator card, link list. */
export function ProfileScreen() {
  const t = useT();
  return (
    <>
      <AppHeader variant="home" />
      <h1 className="sr-only">{t('profile.title')}</h1>
      <SignInGate icon="person" titleKey="profile.guest.title" hintKey="profile.guest.hint">
        <Body />
      </SignInGate>
    </>
  );
}
