'use client';

import Link from 'next/link';
import type { MessageKey } from '@promtis/core';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { Icon, PromptCard, SectionHeader, Skeleton, TemplateCard, EmptyState, Button } from '../ui';
import { collectionPath, toCardData, toTemplateData, type HomeDTO } from './types';
import { useOpenTemplate } from './useOpenTemplate';

export function HomeScreen() {
  const t = useT();
  const locale = useLocale();
  const { user } = useSession();
  const { data, loading, error, reload } = useApi<HomeDTO>('/home');
  const openTemplate = useOpenTemplate();

  const name = data?.greetingName ?? user?.displayName ?? null;
  const quick = [
    { icon: 'movie', label: t('home.quick.video'), to: '/create' },
    { icon: 'auto_fix_high', label: t('home.quick.enhance'), to: '/assistant/chat' },
    { icon: 'calendar_month', label: t('home.quick.plan'), to: '/assistant/plan' },
  ];

  return (
    <div className="px-margin pb-8 flex flex-col gap-space-lg">
      <div className="pt-4">
        <p className="text-secondary">{name ? t('home.greeting', { name }) : t('home.greetingGuest')}</p>
        <h1 className="font-title-lg text-title-lg text-on-surface">{t('home.title')}</h1>
      </div>

      <Link
        href={href(locale, '/search')}
        className="h-12 rounded-full bg-surface-container-lowest border border-[#eee8df] px-4 flex items-center gap-2 text-secondary"
      >
        <Icon name="search" className="text-[20px]" />
        {t('home.search')}
      </Link>

      <div className="grid grid-cols-3 gap-space-sm">
        {quick.map((q) => (
          <Link
            key={q.to}
            href={href(locale, q.to)}
            className="rounded-2xl bg-surface-container-lowest border border-[#eee8df] p-3 flex flex-col items-center gap-1 text-center text-small"
          >
            <Icon name={q.icon} className="text-[24px] text-primary" />
            {q.label}
          </Link>
        ))}
      </div>

      {loading && <Skeleton className="h-48 w-full" />}
      {error && !data && (
        <EmptyState icon="cloud_off" title={t('common.offline')} action={<Button onClick={() => void reload()}>{t('common.retry')}</Button>} />
      )}

      {data && (
        <>
          {data.forYou.length > 0 && (
            <section className="flex flex-col gap-space-sm">
              <SectionHeader title={t('home.section.forYou')} href={href(locale, '/prompts')} />
              <div className="flex gap-3 overflow-x-auto scrollbar-none -mx-margin px-margin">
                {data.forYou.map((p) => (
                  <PromptCard key={p.id} variant="carousel" prompt={toCardData(p)} href={href(locale, `/prompts/${p.slug ?? p.id}`)} />
                ))}
              </div>
            </section>
          )}

          {data.trending.length > 0 && (
            <section className="flex flex-col gap-space-sm">
              <SectionHeader title={t('home.section.popular')} href={href(locale, '/prompts')} />
              <div className="flex flex-col gap-2">
                {data.trending.map((p) => (
                  <PromptCard key={p.id} variant="row" prompt={toCardData(p)} href={href(locale, `/prompts/${p.slug ?? p.id}`)} />
                ))}
              </div>
            </section>
          )}

          {data.newTemplates.length > 0 && (
            <section className="flex flex-col gap-space-sm">
              <SectionHeader title={t('home.section.newTemplates')} />
              <div className="flex gap-3 overflow-x-auto scrollbar-none -mx-margin px-margin">
                {data.newTemplates.map((tp) => (
                  <button key={tp.id} type="button" className="text-left" onClick={() => void openTemplate(tp.id)}>
                    <TemplateCard template={toTemplateData(tp, tp.kind === 'ai_video' ? t('home.template.aiVideo') : t('home.template.caption'))} />
                  </button>
                ))}
              </div>
            </section>
          )}

          {data.seasonal && (
            <Link
              href={href(locale, collectionPath(data.seasonal.query))}
              className="rounded-3xl bg-secondary-fixed p-5 flex flex-col gap-1"
              data-testid="seasonal"
            >
              <span className="text-small font-small-bold text-tertiary">{t('home.seasonal.badge')}</span>
              <b className="font-section-heading">
                {t(`home.seasonal.${data.seasonal.key}.title` as MessageKey)}
              </b>
              <span className="text-small text-secondary">{t('home.seasonal.count', { n: data.seasonal.count })}</span>
              <span className="text-small font-small-bold text-tertiary">{t('home.seasonal.open')}</span>
            </Link>
          )}
        </>
      )}
    </div>
  );
}
