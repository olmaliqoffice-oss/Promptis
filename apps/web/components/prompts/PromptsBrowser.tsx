'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { Button, Chip, EmptyState, Icon, PromptCard, SkeletonList } from '../ui';
import { FILTER_KEYS, toCard, type PromptItem, type PromptPage } from './types';

/** Promptlar tab: Bepul/Bozor tabs, search, filter link, paged list. Filters live in the URL query. */
export function PromptsBrowser() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const session = useSession();
  const tab = params.get('tab') === 'market' ? 'market' : 'free';
  const q = params.get('q') ?? '';
  const [draft, setDraft] = useState(q);
  useEffect(() => setDraft(q), [q]);

  const qs = new URLSearchParams({ tab });
  if (q) qs.set('q', q);
  for (const k of FILTER_KEYS) {
    const v = params.get(k);
    if (v) qs.set(k, v);
  }
  const path = `/prompts?${qs.toString()}`;
  const first = useApi<PromptPage>(path);
  const [more, setMore] = useState<{ path: string; items: PromptItem[]; cursor: string | null } | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);
  const extra = more && more.path === path ? more : null;
  const items = [...(first.data?.items ?? []), ...(extra?.items ?? [])];
  const cursor = extra ? extra.cursor : (first.data?.nextCursor ?? null);

  async function loadMore() {
    if (!cursor) return;
    setLoadingMore(true);
    try {
      const page = await apiFetch<PromptPage>(`${path}&cursor=${encodeURIComponent(cursor)}`, {
        token: session.status === 'authed' ? session.getToken() : null,
      });
      setMore({ path, items: [...(extra?.items ?? []), ...page.items], cursor: page.nextCursor });
    } finally {
      setLoadingMore(false);
    }
  }

  function go(next: Record<string, string | null>) {
    const n = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) n.set(k, v);
      else n.delete(k);
    }
    router.replace(href(locale, `/prompts?${n.toString()}`));
  }

  const activeFilters = FILTER_KEYS.filter((k) => params.get(k)).length;

  return (
    <div className="px-margin pt-2 pb-6 flex flex-col gap-4">
      <h1 className="font-title-lg text-title-lg text-on-secondary-fixed">{t('prompts.title')}</h1>
      <div role="tablist" className="flex gap-2">
        {(['free', 'market'] as const).map((id) => (
          <Chip key={id} role="tab" aria-selected={tab === id} selected={tab === id} onClick={() => go({ tab: id })}>
            {t(id === 'free' ? 'prompts.tab.free' : 'prompts.tab.market')}
          </Chip>
        ))}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          go({ q: draft.trim() || null });
        }}
      >
        <label className="flex-1 flex items-center gap-2 h-11 rounded-[14px] bg-surface-container-lowest border border-[#eee8df] px-3">
          <Icon name="search" className="text-secondary" />
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t('prompts.search')}
            aria-label={t('prompts.search')}
            className="flex-1 bg-transparent outline-none font-body-medium text-small"
          />
        </label>
        <Link
          href={href(locale, `/prompts/filters?${params.toString()}`)}
          aria-label={t('prompts.filters.title')}
          className="relative w-11 h-11 rounded-[14px] bg-surface-container-lowest border border-[#eee8df] flex items-center justify-center"
        >
          <Icon name="tune" />
          {activeFilters > 0 && (
            <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-primary-container text-[10px] flex items-center justify-center">
              {activeFilters}
            </span>
          )}
        </Link>
      </form>
      {first.data && <p className="font-caption text-caption text-secondary">{t('prompts.total', { n: first.data.total })}</p>}

      {first.loading ? (
        <SkeletonList />
      ) : first.error ? (
        <EmptyState icon="cloud_off" title={t('common.offline')} action={<Button onClick={() => void first.reload()}>{t('common.retry')}</Button>} />
      ) : items.length === 0 ? (
        <EmptyState icon="search_off" title={t('prompts.empty')} />
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((p) => (
            <PromptCard key={p.id} variant="list" prompt={toCard(p)} href={href(locale, `/prompts/${p.slug ?? p.id}`)} />
          ))}
          {cursor && (
            <Button variant="secondary" block loading={loadingMore} onClick={() => void loadMore()}>
              {t('prompts.loadMore')}
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
