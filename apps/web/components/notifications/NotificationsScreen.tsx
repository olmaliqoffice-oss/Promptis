'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { useLocale, useT } from '../../lib/i18n';
import { href, stripLocale } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { Chip, ChipRow, EmptyState, SectionHeader, Skeleton } from '../ui';
import { cn } from '../ui/cn';
import type { NotificationDTO, NotificationsPage } from '../home/types';

type Filter = 'all' | 'sales' | 'system';
type Group = 'today' | 'yesterday' | 'earlier';

export function dayGroup(iso: string, now = new Date()): Group {
  const d = new Date(iso);
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const ts = d.getTime();
  if (ts >= start) return 'today';
  if (ts >= start - 86_400_000) return 'yesterday';
  return 'earlier';
}

export function NotificationsScreen() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const { authedFetch, status } = useSession();
  const [filter, setFilter] = useState<Filter>('all');
  const { data, loading, mutate } = useApi<NotificationsPage>('/notifications', { auth: true });

  const items = useMemo(() => (data?.items ?? []).filter((n) => filter === 'all' || n.category === filter), [data, filter]);
  const groups = (['today', 'yesterday', 'earlier'] as const)
    .map((g) => ({ g, rows: items.filter((n) => dayGroup(n.createdAt) === g) }))
    .filter((x) => x.rows.length > 0);

  const markRead = async (body: { ids: string[] } | { all: true }) => {
    mutate((prev) => {
      const cur = prev ?? { items: [], nextCursor: null, unread: 0 };
      const ids = 'all' in body ? null : new Set(body.ids);
      const next = cur.items.map((n) => (!ids || ids.has(n.id) ? { ...n, read: true } : n));
      return { ...cur, items: next, unread: next.filter((n) => !n.read).length };
    });
    await authedFetch('/notifications/read', { method: 'POST', body }).catch(() => {});
  };

  const open = (n: NotificationDTO) => {
    if (!n.read) void markRead({ ids: [n.id] });
    if (n.link) router.push(href(locale, stripLocale(n.link)));
  };

  return (
    <div className="px-margin pb-8 flex flex-col gap-space-md">
      <div className="pt-3 flex items-center justify-between gap-2">
        <ChipRow className="flex-1">
          {(['all', 'sales', 'system'] as const).map((f) => (
            <Chip key={f} selected={filter === f} onClick={() => setFilter(f)}>
              {f === 'all' ? t('common.all') : t(`home.notifications.filter.${f}`)}
            </Chip>
          ))}
        </ChipRow>
        {status === 'authed' && (data?.unread ?? 0) > 0 && (
          <button type="button" className="text-small font-small-bold text-tertiary shrink-0" onClick={() => void markRead({ all: true })}>
            {t('home.notifications.markAll')}
          </button>
        )}
      </div>

      {loading && <Skeleton className="h-32 w-full" />}
      {status !== 'loading' && status !== 'authed' && <EmptyState icon="notifications_off" title={t('common.signInNeeded')} />}

      {data && groups.length === 0 && (
        <EmptyState icon="notifications" title={t('home.notifications.empty')} description={t('home.notifications.emptyText')} />
      )}

      {groups.map(({ g, rows }) => (
        <section key={g} className="flex flex-col gap-2">
          <SectionHeader title={t(`home.notifications.${g}`)} as="h3" />
          {rows.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => open(n)}
              data-unread={!n.read || undefined}
              className={cn(
                'text-left rounded-2xl border p-3 flex flex-col gap-0.5',
                n.read ? 'bg-surface-container-lowest border-[#eee8df]' : 'bg-surface-container-high border-primary/30',
              )}
            >
              <b className="font-small-bold">{n.title}</b>
              <span className="text-small text-secondary">{n.body}</span>
            </button>
          ))}
        </section>
      ))}
    </div>
  );
}
