'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';
import { Button, ButtonLink, EmptyState, Icon, Skeleton, cn } from '../ui';
import { useLocale } from '../../lib/i18n';
import { href, stripLocale } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { S } from './strings';
import NotFound from '../../app/[locale]/not-found';

/** Dev-only sign-in button; in production a non-admin must not even learn the panel exists. */
const DEV = process.env.NODE_ENV !== 'production';

export const NAV = [
  { path: '/admin', label: S.nav.dashboard, icon: 'dashboard' },
  { path: '/admin/users', label: S.nav.users, icon: 'group' },
  { path: '/admin/payments', label: S.nav.payments, icon: 'payments' },
  { path: '/admin/payouts', label: S.nav.payouts, icon: 'account_balance_wallet' },
  { path: '/admin/moderation', label: S.nav.moderation, icon: 'shield' },
  { path: '/admin/catalog', label: S.nav.catalog, icon: 'inventory_2' },
  { path: '/admin/agents', label: S.nav.agents, icon: 'smart_toy' },
  { path: '/admin/approvals', label: S.nav.approvals, icon: 'task_alt' },
  { path: '/admin/audit', label: S.nav.audit, icon: 'history' },
] as const;

/**
 * Session guard. The admin panel is invisible to everyone except the founder: inside Telegram
 * and for any non-admin it renders the ordinary 404 page (no "access denied" hint).
 */
export function AdminGuard({ children }: { children: ReactNode }) {
  const { status, user, loginDev, inTelegram } = useSession();
  if (inTelegram) return <NotFound />;
  if (status === 'loading') return <div className="p-6"><Skeleton className="h-8 w-48" /></div>;
  if (status !== 'authed' && !DEV) return <NotFound />;
  if (status !== 'authed')
    return (
      <EmptyState
        icon="lock"
        title={S.signIn}
        description={S.signInNeeded}
        action={inTelegram ? undefined : <Button size="md" onClick={() => void loginDev('Admin').catch(() => {})}>{S.signIn}</Button>}
      />
    );
  if (user?.role !== 'admin') return <NotFound />;
  return <>{children}</>;
}

/** Calm full-page notice: the admin panel is desktop-only (no mobile layout). */
export function DesktopOnly() {
  return (
    <div className="fixed inset-0 z-50 bg-paper text-ink grid place-items-center p-8">
      <div className="max-w-md text-center flex flex-col items-center gap-3">
        <span className="h-14 w-14 rounded-full bg-primary-container grid place-items-center text-on-secondary-fixed"><Icon name="desktop_windows" size={28} /></span>
        <h1 className="font-title-lg text-title-lg">{S.desktopOnly}</h1>
        <p className="text-small text-muted">{S.desktopOnlyText}</p>
      </div>
    </div>
  );
}

const MIN_WIDTH = 1024;

export function AdminShell({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const { inTelegram } = useSession();
  const pathname = stripLocale(usePathname() ?? '/');
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const check = () => setNarrow(window.innerWidth < MIN_WIDTH);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);
  const active = (p: string) => (p === '/admin' ? pathname === '/admin' : pathname.startsWith(p));
  // the 3D office is its own full-screen page: the gate does not apply to it
  if (inTelegram) return <NotFound />;
  if (narrow && !pathname.startsWith('/admin/office')) return <DesktopOnly />;
  // fixed: breaks out of the root layout's 30rem app column (foundation-owned)
  return (
    <div className="fixed inset-0 z-50 bg-paper text-ink flex">
      <aside className="w-60 shrink-0 flex flex-col gap-4 p-4 border-r border-line bg-surface-container-lowest h-full overflow-y-auto">
        <div className="font-section-heading text-section-heading px-3">{S.brand}</div>
        <nav aria-label="Admin" className="flex flex-col gap-0.5">
          {NAV.map((n) => (
            <Link
              key={n.path}
              href={href(locale, n.path)}
              aria-current={active(n.path) ? 'page' : undefined}
              className={cn('flex items-center gap-2 rounded-tile px-3 h-10 font-small-bold text-small-bold', active(n.path) ? 'bg-primary-container text-on-secondary-fixed' : 'text-muted hover:bg-line')}
            >
              <Icon name={n.icon} size={20} />
              {n.label}
            </Link>
          ))}
        </nav>
      </aside>
      <div className="flex-1 min-w-0 h-full overflow-y-auto flex flex-col">
        <header className="sticky top-0 z-40 flex items-center gap-2 h-14 px-6 border-b border-line bg-paper/95 backdrop-blur-sm">
          <div className="flex-1" />
          <ButtonLink href={href(locale, '/admin/office')} size="sm" variant="ink">🏢 {S.office}</ButtonLink>
        </header>
        <main className="flex-1 p-6 max-w-[1280px] w-full">
          <AdminGuard>{children}</AdminGuard>
        </main>
      </div>
    </div>
  );
}
