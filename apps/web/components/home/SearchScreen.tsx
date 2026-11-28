'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { Avatar, Chip, ChipRow, EmptyState, Icon, PromptCard, SectionHeader, Skeleton, TemplateCard } from '../ui';
import { toCardData, toTemplateData, type SearchDTO } from './types';
import { useOpenTemplate } from './useOpenTemplate';

type Filter = 'all' | 'prompts' | 'templates' | 'creators';

export function SearchScreen() {
  const t = useT();
  const locale = useLocale();
  const { authedFetch, status } = useSession();
  const [input, setInput] = useState('');
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const openTemplate = useOpenTemplate();

  useEffect(() => {
    const id = setTimeout(() => setQ(input.trim()), 300);
    return () => clearTimeout(id);
  }, [input]);

  const { data, loading, mutate } = useApi<SearchDTO>(`/search?q=${encodeURIComponent(q)}`);
  const show = (f: Filter) => filter === 'all' || filter === f;

  const clearRecent = async () => {
    if (status === 'authed') await authedFetch('/search/recent', { method: 'DELETE' }).catch(() => {});
    mutate((prev) => (prev ? { ...prev, recent: [] } : (prev as never)));
  };

  const hasQuery = q.length > 0;
  const empty = data && hasQuery && data.prompts.total + data.templates.total + data.creators.total === 0;

  return (
    <div className="px-margin pb-8 flex flex-col gap-space-md">
      <div className="pt-3 flex items-center gap-2">
        <div className="flex-1 h-12 rounded-full bg-surface-container-lowest border border-[#eee8df] px-4 flex items-center gap-2">
          <Icon name="search" className="text-[20px] text-secondary" />
          <input
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('home.search')}
            aria-label={t('home.search.title')}
            className="flex-1 bg-transparent outline-none"
          />
          {input && (
            <button type="button" aria-label={t('home.search.clearInput')} onClick={() => setInput('')}>
              <Icon name="close" className="text-[18px]" />
            </button>
          )}
        </div>
      </div>

      {hasQuery && (
        <ChipRow>
          {(['all', 'prompts', 'templates', 'creators'] as const).map((f) => (
            <Chip key={f} selected={filter === f} onClick={() => setFilter(f)}>
              {f === 'all' ? t('common.all') : t(`home.search.filter.${f}`)}
            </Chip>
          ))}
        </ChipRow>
      )}

      {loading && <Skeleton className="h-40 w-full" />}

      {data && !hasQuery && (
        <>
          {data.recent.length > 0 && (
            <section className="flex flex-col gap-2">
              <SectionHeader
                title={t('home.search.recent')}
                aside={
                  <button type="button" className="text-small font-small-bold text-tertiary" onClick={() => void clearRecent()}>
                    {t('home.search.clearRecent')}
                  </button>
                }
              />
              <div className="flex flex-wrap gap-2">
                {data.recent.map((r) => (
                  <Chip key={r} icon="history" onClick={() => setInput(r)}>{r}</Chip>
                ))}
              </div>
            </section>
          )}
          {data.popular.length > 0 && (
            <section className="flex flex-col gap-2">
              <SectionHeader title={t('home.search.popular')} />
              <div className="flex flex-wrap gap-2">
                {data.popular.map((r) => (
                  <Chip key={r} icon="trending_up" onClick={() => setInput(r)}>{r}</Chip>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {empty && <EmptyState icon="search_off" title={t('home.search.noResults')} description={t('home.search.noResultsText')} />}

      {data && hasQuery && !empty && (
        <>
          {show('prompts') && data.prompts.items.length > 0 && (
            <section className="flex flex-col gap-2">
              <SectionHeader title={t('home.search.section.prompts', { n: data.prompts.total })} />
              {data.prompts.items.map((p) => (
                <PromptCard key={p.id} variant="list" prompt={toCardData(p)} href={href(locale, `/prompts/${p.slug ?? p.id}`)} />
              ))}
            </section>
          )}
          {show('templates') && data.templates.items.length > 0 && (
            <section className="flex flex-col gap-2">
              <SectionHeader title={t('home.search.section.templates', { n: data.templates.total })} />
              <div className="flex gap-3 overflow-x-auto scrollbar-none -mx-margin px-margin">
                {data.templates.items.map((tp) => (
                  <button key={tp.id} type="button" className="text-left" onClick={() => void openTemplate(tp.id)}>
                    <TemplateCard template={toTemplateData(tp, t('home.template.caption'))} />
                  </button>
                ))}
              </div>
            </section>
          )}
          {show('creators') && data.creators.items.length > 0 && (
            <section className="flex flex-col gap-2">
              <SectionHeader title={t('home.search.section.creators')} />
              {data.creators.items.map((c) => (
                <Link
                  key={c.id}
                  href={href(locale, `/creator/${c.handle ?? c.id}`)}
                  className="flex items-center gap-3 rounded-2xl bg-surface-container-lowest border border-[#eee8df] p-3"
                >
                  <Avatar src={c.avatarUrl} name={c.displayName} size={44} />
                  <div className="flex-1 min-w-0">
                    <b className="block truncate">{c.displayName}</b>
                    <span className="text-small text-secondary truncate block">
                      {t('home.search.creatorPrompts', { bio: c.bio ?? '', n: c.promptsCount })}
                    </span>
                  </div>
                  <span className="text-small font-small-bold text-tertiary">{t('home.search.creatorView')}</span>
                </Link>
              ))}
            </section>
          )}
        </>
      )}
    </div>
  );
}
