'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { fileUrl } from '../../lib/api';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { AppHeader, BottomSheet, Card, EmptyState, Icon, IconTile, SkeletonList } from '../ui';
import { routeFor, type ProjectStatus, type Template } from './studio';

interface RecentItem {
  id: string;
  title: string;
  status: ProjectStatus;
  step: number;
  coverUrl: string | null;
}

/** Yaratish markazi: three ways in (idea / template / prompt) + recent projects. */
export function Hub() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const { status, authedFetch, loginDev } = useSession();
  const recent = useApi<{ items: RecentItem[] }>('/studio/projects?limit=3');
  const [sheet, setSheet] = useState(false);
  const templates = useApi<{ items: Template[] }>(sheet ? '/studio/templates' : null);
  const [busy, setBusy] = useState(false);

  async function start(body: Record<string, unknown>) {
    if (status !== 'authed') {
      await loginDev().catch(() => undefined);
      return;
    }
    setBusy(true);
    try {
      const p = await authedFetch<{ id: string }>('/studio/projects', { method: 'POST', body: { language: locale, ...body } });
      router.push(href(locale, `/create/${p.id}/idea`));
    } finally {
      setBusy(false);
    }
  }

  const options = [
    { key: 'idea', icon: 'lightbulb', tint: 'coral' as const, onClick: () => void start({ source: 'idea' }) },
    { key: 'template', icon: 'dashboard_customize', tint: 'blue' as const, onClick: () => setSheet(true) },
    { key: 'prompt', icon: 'auto_stories', tint: 'violet' as const, href: href(locale, '/prompts') },
  ] as const;

  return (
    <>
      <AppHeader variant="home" />
      <div className="px-margin pt-4 pb-8 flex flex-col gap-6">
        <h1 className="font-title-lg text-title-lg text-on-secondary-fixed">{t('studio.hub.heading')}</h1>
        <div className="flex flex-col gap-3">
          {options.map((o) => {
            const inner = (
              <Card padding="md" className="flex items-center gap-4">
                <IconTile icon={o.icon} tint={o.tint} />
                <div className="flex-1 min-w-0">
                  <p className="font-title-md text-title-md text-on-secondary-fixed">{t(`studio.hub.${o.key}`)}</p>
                  <p className="font-small text-small text-secondary">{t(`studio.hub.${o.key}Desc`)}</p>
                </div>
                <Icon name="chevron_right" className="text-secondary" />
              </Card>
            );
            return 'href' in o ? (
              <Link key={o.key} href={o.href} className="block">
                {inner}
              </Link>
            ) : (
              <button key={o.key} type="button" onClick={o.onClick} disabled={busy} className="text-left block w-full disabled:opacity-60">
                {inner}
              </button>
            );
          })}
        </div>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-title-md text-title-md text-on-secondary-fixed">{t('studio.hub.recent')}</h2>
            <Link href={href(locale, '/profile/videos')} className="font-small-bold text-small-bold text-primary">
              {t('studio.hub.all')}
            </Link>
          </div>
          {recent.loading ? (
            <SkeletonList rows={2} />
          ) : (recent.data?.items.length ?? 0) === 0 ? (
            <EmptyState icon="movie" title={t('studio.hub.empty')} />
          ) : (
            recent.data!.items.map((p) => (
              <Card key={p.id} href={href(locale, routeFor(p))} padding="sm" className="flex items-center gap-3">
                <div className="w-12 h-16 rounded-xl bg-surface-container-high overflow-hidden shrink-0">
                  {p.coverUrl ? <img src={fileUrl(p.coverUrl) ?? ''} alt="" className="w-full h-full object-cover" /> : null}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-title-md text-body-medium text-on-secondary-fixed truncate">{p.title}</p>
                  <p className="font-small text-small text-secondary">{t(`studio.status.${p.status}`)}</p>
                </div>
                <Icon name="chevron_right" className="text-secondary" />
              </Card>
            ))
          )}
        </section>
      </div>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title={t('studio.hub.pickTemplate')}>
        {templates.loading ? (
          <SkeletonList rows={3} />
        ) : (
          <div className="flex flex-col gap-2 pb-4">
            {templates.data?.items.map((tp) => (
              <button
                key={tp.id}
                type="button"
                onClick={() => void start({ source: 'template', templateId: tp.id })}
                className="flex items-center justify-between rounded-2xl bg-surface-container-low px-4 py-3 text-left"
              >
                <span className="font-title-md text-body-medium">{tp.name}</span>
                <span className="font-code-label text-code-label text-secondary">{tp.pricePer30s}</span>
              </button>
            ))}
          </div>
        )}
      </BottomSheet>
    </>
  );
}
