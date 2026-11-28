'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { fileUrl } from '../../lib/api';
import { formatDate } from '../../lib/format';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { routeFor } from '../studio/studio';
import { AppHeader, BottomSheet, Button, ButtonLink, Chip, ChipRow, EmptyState, Icon, Skeleton, useToast } from '../ui';
import { cn } from '../ui/cn';
import { SignInGate } from './SignInGate';
import type { VideoItem } from './types';

type Filter = 'all' | 'done' | 'processing' | 'failed';

const matches = (v: VideoItem, f: Filter) =>
  f === 'all' || (f === 'done' && v.status === 'done') || (f === 'processing' && (v.status === 'queued' || v.status === 'rendering')) || (f === 'failed' && v.status === 'failed');

const mmss = (s: number | null) => (s ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}` : '--:--');

function Body() {
  const t = useT();
  const locale = useLocale();
  const toast = useToast();
  const { authedFetch } = useSession();
  const { data, loading, error, reload, mutate } = useApi<{ items: VideoItem[] }>('/studio/projects?limit=100', { auth: true });
  const [filter, setFilter] = useState<Filter>('all');
  const [menu, setMenu] = useState<VideoItem | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  const items = useMemo(() => (data?.items ?? []).filter((v) => v.status !== 'draft'), [data]);
  const shown = items.filter((v) => matches(v, filter));

  function closeMenu() {
    setMenu(null);
    setConfirming(false);
  }

  async function remove(v: VideoItem) {
    setBusy(true);
    try {
      await authedFetch(`/studio/projects/${v.id}`, { method: 'DELETE' });
      mutate({ items: (data?.items ?? []).filter((x) => x.id !== v.id) });
      toast.success(t('profile.videos.deleted'));
      closeMenu();
    } catch {
      toast.error(t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  async function share(v: VideoItem) {
    const url = fileUrl(v.outputUrl);
    const abs = url && typeof window !== 'undefined' ? new URL(url, window.location.origin).toString() : url;
    const nav = navigator as Navigator & { share?: (d: { title: string; url: string }) => Promise<void> };
    try {
      if (nav.share && abs) await nav.share({ title: v.title, url: abs });
      else if (abs) {
        await navigator.clipboard.writeText(abs);
        toast.success(t('common.copied'));
      }
    } catch {
      /* share sheet dismissed */
    }
    closeMenu();
  }

  const label = (v: VideoItem) =>
    v.status === 'done'
      ? { text: t('profile.videos.statusDone'), cls: 'bg-mint-tint text-mint', dot: 'bg-mint' }
      : v.status === 'failed'
        ? { text: t('profile.videos.statusFailed'), cls: 'bg-surface-container-highest text-on-surface-variant', dot: 'bg-outline' }
        : { text: t('profile.videos.statusProcessing'), cls: 'bg-primary-fixed text-on-primary-fixed', dot: 'bg-on-primary-fixed animate-pulse' };

  return (
    <div className="px-margin pt-2 pb-8 flex flex-col gap-4">
      <div className="flex items-center gap-2 bg-surface-container-low p-3 rounded-xl text-on-surface-variant">
        <Icon name="info" className="shrink-0" />
        <p className="font-small text-small">{t('profile.videos.notice')}</p>
      </div>

      <ChipRow>
        {(['all', 'done', 'processing', 'failed'] as const).map((f) => (
          <Chip key={f} selected={filter === f} onClick={() => setFilter(f)}>
            {t(`profile.videos.${f}`)}
          </Chip>
        ))}
      </ChipRow>

      {loading ? (
        <div className="grid grid-cols-2 gap-gutter">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="aspect-[9/16] rounded-2xl" />
          ))}
        </div>
      ) : !data ? (
        <EmptyState
          icon="cloud_off"
          title={error?.isNetwork ? t('common.offline') : t('common.error')}
          action={<Button onClick={() => void reload()}>{t('common.retry')}</Button>}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon="movie"
          tint="coral"
          title={t('profile.videos.empty')}
          description={t('profile.videos.emptyHint')}
          action={
            <ButtonLink href={href(locale, '/create')} icon="add">
              {t('profile.videos.create')}
            </ButtonLink>
          }
        />
      ) : shown.length === 0 ? (
        <EmptyState icon="filter_list" title={t('profile.videos.emptyFilter')} />
      ) : (
        <ul className="grid grid-cols-2 gap-gutter">
          {shown.map((v) => {
            const l = label(v);
            const cover = fileUrl(v.coverUrl);
            return (
              <li key={v.id} className="flex flex-col bg-surface-container-lowest rounded-2xl p-2.5 shadow-[0_1px_2px_rgba(31,27,22,0.06)] relative">
                <Link href={href(locale, routeFor(v))} className="relative w-full aspect-[9/16] rounded-xl overflow-hidden bg-surface-container block">
                  {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cover} alt="" className={cn('w-full h-full object-cover', v.status === 'failed' && 'opacity-60')} />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center text-on-surface-variant">
                      <Icon name={v.status === 'failed' ? 'error' : 'movie'} className="text-[32px]" />
                    </span>
                  )}
                  <span className="absolute bottom-2 right-2 bg-black/60 px-1.5 py-0.5 rounded text-[10px] text-white font-code-preview">{mmss(v.durationS)}</span>
                  <span className={cn('absolute top-2 left-2 px-2 py-0.5 rounded-full text-[11px] font-small-bold flex items-center gap-1 shadow-sm max-w-[calc(100%-3.5rem)]', l.cls)}>
                    <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', l.dot)} />
                    <span className="truncate">{l.text}</span>
                  </span>
                </Link>
                {v.status !== 'queued' && v.status !== 'rendering' ? (
                  <button
                    type="button"
                    aria-label={t('profile.videos.more')}
                    onClick={() => setMenu(v)}
                    className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-black/40 text-white flex items-center justify-center hover:bg-black/60"
                  >
                    <Icon name="more_vert" />
                  </button>
                ) : null}
                <div className="pt-2.5 px-1 flex flex-col gap-0.5">
                  <h3 className="font-small-bold text-small text-on-surface truncate">{v.title || t('profile.videos.untitled')}</h3>
                  <span className="font-caption text-caption text-on-surface-variant">{formatDate(locale, v.createdAt, { day: 'numeric', month: 'long' })}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <BottomSheet open={menu !== null} onClose={closeMenu} title={menu?.title || t('profile.videos.untitled')}>
        {menu ? (
          confirming ? (
            <div className="flex flex-col gap-3 pb-2">
              <p className="font-body-default text-body-default text-on-surface">{t('profile.videos.deleteConfirm')}</p>
              <Button variant="danger" block loading={busy} onClick={() => void remove(menu)}>
                {t('profile.videos.delete')}
              </Button>
              <Button variant="secondary" block onClick={() => setConfirming(false)}>
                {t('common.cancel')}
              </Button>
            </div>
          ) : (
            <div className="flex flex-col pb-2">
              {menu.status === 'done' && menu.outputUrl ? (
                <>
                  <a
                    href={fileUrl(menu.outputUrl) ?? '#'}
                    download
                    target="_blank"
                    rel="noreferrer"
                    onClick={closeMenu}
                    className="flex items-center gap-3 px-2 min-h-12 rounded-lg hover:bg-surface-container font-body-default text-body-default"
                  >
                    <Icon name="download" /> {t('profile.videos.download')}
                  </a>
                  <button type="button" onClick={() => void share(menu)} className="flex items-center gap-3 px-2 min-h-12 rounded-lg hover:bg-surface-container text-left font-body-default text-body-default">
                    <Icon name="share" /> {t('profile.videos.share')}
                  </button>
                </>
              ) : null}
              <Link
                href={href(locale, menu.status === 'done' ? `/create/${menu.id}/script?rerender=1` : routeFor(menu))}
                onClick={closeMenu}
                className="flex items-center gap-3 px-2 min-h-12 rounded-lg hover:bg-surface-container font-body-default text-body-default"
              >
                <Icon name="refresh" /> {t('profile.videos.redo')}
              </Link>
              <button type="button" onClick={() => setConfirming(true)} className="flex items-center gap-3 px-2 min-h-12 rounded-lg hover:bg-error-container/20 text-left text-error font-body-default text-body-default">
                <Icon name="delete" /> {t('profile.videos.delete')}
              </button>
            </div>
          )
        ) : null}
      </BottomSheet>
    </div>
  );
}

/** /profile/videos — Videolarim: filter chips + 2-column grid with a per-video action sheet. */
export function VideosScreen() {
  const t = useT();
  return (
    <>
      <AppHeader variant="page" title={t('profile.videos.title')} backHref="/profile" />
      <SignInGate icon="movie" titleKey="profile.guest.title" hintKey="profile.guest.hint">
        <Body />
      </SignInGate>
    </>
  );
}
