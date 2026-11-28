'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ReactNode } from 'react';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { Avatar } from './Avatar';
import { Button, IconButton } from './Button';
import { cn } from './cn';
import { CreditPill } from './CreditPill';
import { Icon } from './Icon';
import { Logo } from './Logo';

const BAR = 'sticky top-0 z-40 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(31,27,22,0.04)] pt-safe';

export type AppHeaderProps =
  | {
      /** Tab roots: logo + credit pill + bell + avatar (Stitch home). */
      variant: 'home';
      /** Override the bell dot (default: `user.unreadNotifications > 0` from the session). */
      unread?: boolean;
      className?: string;
    }
  | {
      /** Inner pages: back arrow + title + optional actions (Stitch hamyon/profil). */
      variant: 'page';
      title: ReactNode;
      /** Center the title (default left, next to the back arrow). */
      center?: boolean;
      /** Right side, usually <IconButton>s. */
      actions?: ReactNode;
      /** Where "back" goes when there is no history (deep link). Locale-less path, default `/`. */
      backHref?: string;
      /** Custom back handler (e.g. confirm before leaving a form). */
      onBack?: () => void;
      className?: string;
    }
  | {
      /** Full-screen flows (studio wizard): title + close (X) on the right. */
      variant: 'wizard';
      title?: ReactNode;
      /** Locale-less path the X goes to (default `/create`), or use onClose. */
      closeHref?: string;
      onClose?: () => void;
      actions?: ReactNode;
      className?: string;
    };

export function AppHeader(props: AppHeaderProps) {
  if (props.variant === 'home') return <HomeHeader {...props} />;
  if (props.variant === 'wizard') return <WizardHeader {...props} />;
  return <PageHeader {...props} />;
}

function HomeHeader({ unread, className }: Extract<AppHeaderProps, { variant: 'home' }>) {
  const locale = useLocale();
  const t = useT();
  const { status, user, balance, inTelegram, loginDev } = useSession();
  const hasUnread = unread ?? (user?.unreadNotifications ?? 0) > 0;
  const signedOut = status === 'guest' || status === 'error';

  return (
    <header className={cn(BAR, className)}>
      <div className="h-16 px-margin flex items-center justify-between">
        <Link href={href(locale)} aria-label="Promtis" className="flex items-center">
          <Logo />
        </Link>
        <div className="flex items-center gap-space-sm">
          {signedOut && !inTelegram ? (
            <Button size="sm" variant="primary" onClick={() => void loginDev().catch(() => {})}>
              {t('common.signIn')}
            </Button>
          ) : (
            <CreditPill
              value={status === 'authed' ? (balance?.available ?? 0) : null}
              href={href(locale, '/wallet')}
              label={balance ? t('balance.credits', { n: balance.available }) : undefined}
            />
          )}
          <Link
            href={href(locale, '/notifications')}
            aria-label={t('common.notifications')}
            className="w-11 h-11 relative flex items-center justify-center rounded-full text-on-secondary-fixed hover:bg-surface-container transition-colors"
          >
            <Icon name="notifications" className="text-[22px]" />
            {hasUnread && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#FE5A35]" data-testid="unread-dot" />
            )}
          </Link>
          <Link href={href(locale, '/profile')} aria-label={t('tab.profile')} className="w-10 h-10 flex items-center justify-center">
            <Avatar src={user?.avatarUrl} name={user?.displayName} size={32} />
          </Link>
        </div>
      </div>
    </header>
  );
}

function useBack(fallback: string, onBack?: () => void) {
  const router = useRouter();
  const locale = useLocale();
  return () => {
    if (onBack) return onBack();
    if (typeof window !== 'undefined' && window.history.length > 1) router.back();
    else router.push(href(locale, fallback));
  };
}

function PageHeader({ title, center, actions, backHref = '/', onBack, className }: Extract<AppHeaderProps, { variant: 'page' }>) {
  const t = useT();
  const back = useBack(backHref, onBack);
  return (
    <header className={cn(BAR, className)}>
      <div className="relative h-14 px-margin flex items-center justify-between gap-space-sm">
        <div className="flex items-center gap-space-xs min-w-0">
          <IconButton icon="arrow_back" label={t('common.back')} onClick={back} iconClassName="text-[24px]" className="-ml-2 shrink-0" />
          {!center && <h1 className="font-title-md text-title-md text-on-surface tracking-tight truncate">{title}</h1>}
        </div>
        {center && (
          <h1 className="absolute left-1/2 -translate-x-1/2 max-w-[60%] font-title-md text-title-md text-on-surface tracking-tight truncate text-center">
            {title}
          </h1>
        )}
        <div className="flex items-center gap-space-xs shrink-0">{actions}</div>
      </div>
    </header>
  );
}

function WizardHeader({ title, closeHref = '/create', onClose, actions, className }: Extract<AppHeaderProps, { variant: 'wizard' }>) {
  const t = useT();
  const router = useRouter();
  const locale = useLocale();
  return (
    <header className={cn(BAR, className)}>
      <div className="h-14 px-margin flex items-center justify-between gap-space-sm">
        <h1 className="font-title-md text-title-md text-on-surface tracking-tight truncate">{title}</h1>
        <div className="flex items-center gap-space-xs shrink-0">
          {actions}
          <IconButton
            icon="close"
            label={t('common.close')}
            onClick={() => (onClose ? onClose() : router.push(href(locale, closeHref)))}
            className="-mr-2"
          />
        </div>
      </div>
    </header>
  );
}
