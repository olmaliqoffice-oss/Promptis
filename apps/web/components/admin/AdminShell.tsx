'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Button, ButtonLink, EmptyState, Icon, Skeleton, cn } from '../ui';
import { useLocale } from '../../lib/i18n';
import { href, stripLocale } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { S } from './strings';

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

/** Session guard: guests get sign-in, non-admins "Ruxsat yo'q", admins get children. */
export function AdminGuard({ children }: { children: ReactNode }) {
  const { status, user, loginDev, inTelegram } = useSession();
  if (status === 'loading') return <div className="p-6"><Skeleton className="h-8 w-48" /></div>;
  if (status !== 'authed')
    return (
      <EmptyState
        icon="lock"
        title={S.signIn}
        description={S.signInNeeded}
        action={inTelegram ? undefined : <Button size="md" onClick={() => void loginDev('Admin').catch(() => {})}>{S.signIn}</Button>}
      />
    );
  if (user?.role !== 'admin') return <EmptyState icon="block" tint="coral" title={S.noAccess} description={S.noAccessText} />;
  return <>{children}</>;
}

export function AdminShell({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const pathname = stripLocale(usePathname() ?? '/');
  const [menu, setMenu] = useState(false);
  const active = (p: string) => (p === '/admin' ? pathname === '/admin' : pathname.startsWith(p));
  const links = (
    <nav aria-label="Admin" className="flex flex-col gap-0.5">
      {NAV.map((n) => (
        <Link
          key={n.path}
          href={href(locale, n.path)}
          onClick={() => setMenu(false)}
          aria-current={active(n.path) ? 'page' : undefined}
          className={cn('flex items-center gap-2 rounded-tile px-3 h-10 font-small-bold text-small-bold', active(n.path) ? 'bg-primary-container text-on-secondary-fixed' : 'text-muted hover:bg-line')}
        >
          <Icon name={n.icon} size={20} />
          {n.label}
        </Link>
      ))}
    </nav>
  );
  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col md:flex-row">
      <aside className="hidden md:flex w-60 shrink-0 flex-col gap-4 p-4 border-r border-line bg-surface-container-lowest">
        <div className="font-section-heading text-section-heading px-3">{S.brand}</div>
        {links}
      </aside>
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-40 flex items-center gap-2 h-14 px-4 border-b border-line bg-paper">
          <button type="button" className="md:hidden h-10 w-10 grid place-items-center" aria-label="Menyu" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
            <Icon name={menu ? 'close' : 'menu'} />
          </button>
          <span className="md:hidden font-small-bold text-small-bold">{S.brand}</span>
          <div className="flex-1" />
          <ButtonLink href={href(locale, '/admin/office')} size="sm" variant="ink">🏢 {S.office}</ButtonLink>
        </header>
        {menu && <div className="md:hidden p-3 border-b border-line bg-surface-container-lowest">{links}</div>}
        <main className="flex-1 p-4 md:p-6 max-w-[1200px] w-full">
          <AdminGuard>{children}</AdminGuard>
        </main>
      </div>
    </div>
  );
}
