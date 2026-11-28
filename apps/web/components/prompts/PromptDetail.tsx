'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useRef, useState } from 'react';
import { fileUrl } from '../../lib/api';
import { formatDate, formatRating } from '../../lib/format';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { Avatar, Badge, BottomSheet, Button, Chip, EmptyState, Icon, PromptCard, SkeletonList, TextArea, useToast } from '../ui';
import { toCard, type PromptItem } from './types';

interface Detail {
  id: string;
  slug: string | null;
  title: string;
  description: string | null;
  kind: 'free' | 'open_paid' | 'closed_recipe';
  type: string;
  models: string[];
  priceCredits: number;
  authorFeeCredits: number;
  isProven: boolean;
  variables: { key?: string; name?: string; label?: string }[];
  body: string | null;
  bodyLocked: boolean;
  proofs: { id: string; mediaUrl: string; mediaType: 'image' | 'video'; source: string }[];
  userResults: { id: string; mediaUrl: string; fromPromtis: boolean }[];
  stats: { ratingAvg: number; ratingCount: number; copiesCount: number; commentsCount: number; resultsCount: number };
  author: { id: string; displayName: string | null; avatarUrl: string | null; promptsCount: number } | null;
  me: {
    isAuthor: boolean;
    purchased: boolean;
    saved: boolean;
    myRating: number | null;
    canRate: boolean;
    canAddResult: boolean;
    canComment: boolean;
  } | null;
}

interface CommentItem {
  id: string;
  kind: 'comment' | 'result' | 'rating' | 'variant';
  text: string;
  mediaUrl: string | null;
  mediaFromPromtis: boolean;
  status: 'visible' | 'pending' | 'hidden' | 'rejected';
  statusReason: string | null;
  createdAt: string;
  user: { displayName: string | null; avatarUrl: string | null };
  isAuthor: boolean;
  isMine: boolean;
}

const REASONS = ['offensive', 'spam', 'mismatch', 'leak', 'other'] as const;
const KINDS = ['all', 'comment', 'result', 'variant'] as const;

function Media({ url, type, className }: { url: string; type?: string; className?: string }) {
  const src = fileUrl(url) ?? '';
  const isVideo = type === 'video' || /\.(mp4|webm|mov)(\?|$)/i.test(url);
  // plain tags: media is served by the API/storage on arbitrary hosts
  return isVideo ? <video src={src} controls playsInline className={className} /> : <img src={src} alt="" loading="lazy" className={className} />;
}

export function PromptDetail() {
  const { id } = useParams<{ id: string }>();
  const t = useT();
  const locale = useLocale();
  const toast = useToast();
  const session = useSession();
  const authed = session.status === 'authed';
  const detail = useApi<Detail>(`/prompts/${id}`);
  const similar = useApi<{ items: PromptItem[] }>(`/prompts/${id}/similar?limit=4`);
  const [kind, setKind] = useState<(typeof KINDS)[number]>('all');
  const comments = useApi<{ items: CommentItem[] }>(`/prompts/${id}/comments?kind=${kind}`);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [revealed, setRevealed] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const d = detail.data;
  if (detail.loading) return <SkeletonList className="px-margin pt-4" />;
  if (!d)
    return (
      <EmptyState
        icon="search_off"
        title={t('prompts.detail.notFound')}
        action={
          <Button onClick={() => void detail.reload()} variant="secondary">
            {t('common.retry')}
          </Button>
        }
      />
    );

  const body = d.body ?? revealed;
  const price = d.kind === 'open_paid' ? d.priceCredits : d.kind === 'closed_recipe' ? d.authorFeeCredits : 0;
  const needSignIn = () => {
    toast.show(t('prompts.detail.signIn'));
    return !authed;
  };
  const act = async <T,>(fn: () => Promise<T>): Promise<T | undefined> => {
    try {
      return await fn();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t('common.error'));
      return undefined;
    }
  };

  async function copy() {
    if (needSignIn()) return;
    const r = await act(() => session.authedFetch<{ body: string }>(`/prompts/${d!.id}/copy`, { method: 'POST' }));
    if (!r) return;
    setRevealed(r.body);
    try {
      await navigator.clipboard.writeText(r.body);
    } catch {
      // clipboard may be blocked (Telegram webview): text stays visible on screen
    }
    toast.success(t('prompts.detail.copied'));
    void detail.reload();
  }

  async function toggleSave() {
    if (needSignIn()) return;
    const on = !d!.me?.saved;
    await act(() => session.authedFetch(`/prompts/${d!.id}/save`, { method: on ? 'POST' : 'DELETE' }));
    void detail.reload();
  }

  async function rate(stars: number) {
    if (needSignIn()) return;
    await act(() => session.authedFetch(`/prompts/${d!.id}/rating`, { method: 'POST', body: { stars } }));
    void detail.reload();
  }

  async function postComment(extra: { kind?: 'comment' | 'result'; mediaUrl?: string } = {}) {
    if (needSignIn()) return;
    setSending(true);
    const r = await act(() =>
      session.authedFetch<{ comment: CommentItem }>(`/prompts/${d!.id}/comments`, {
        method: 'POST',
        body: { kind: extra.kind ?? 'comment', text, mediaUrl: extra.mediaUrl },
      }),
    );
    setSending(false);
    if (!r) return;
    setText('');
    toast.show(r.comment.status === 'visible' ? t('prompts.comments.posted') : t('prompts.comments.pending'));
    void comments.reload();
  }

  async function addResult(file: File) {
    const fd = new FormData();
    fd.append('file', file);
    const up = await act(() => session.authedFetch<{ url: string }>('/uploads', { method: 'POST', body: fd }));
    if (up) await postComment({ kind: 'result', mediaUrl: up.url });
  }

  async function report(reason: (typeof REASONS)[number]) {
    setReportOpen(false);
    if (needSignIn()) return;
    const r = await act(() => session.authedFetch(`/prompts/${d!.id}/report`, { method: 'POST', body: { reason } }));
    if (r) toast.success(t('prompts.report.sent'));
  }

  return (
    <div className="px-margin pt-2 pb-28 flex flex-col gap-5">
      {d.proofs.length > 0 && (
        <section aria-label={t('prompts.detail.proofs')} className="flex gap-3 overflow-x-auto -mx-margin px-margin snap-x">
          {d.proofs.map((p) => (
            <Media key={p.id} url={p.mediaUrl} type={p.mediaType} className="h-72 aspect-[9/16] rounded-2xl object-cover snap-start shrink-0 bg-surface-container" />
          ))}
        </section>
      )}

      <header className="flex flex-col gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          {d.kind === 'closed_recipe' ? <Badge variant="closed" shape="tag" /> : d.isProven && <Badge variant="proven" shape="tag" />}
          <span className="font-caption text-caption text-secondary">{d.models.join(', ')}</span>
        </div>
        <h1 className="font-title-lg text-title-lg text-on-secondary-fixed">{d.title}</h1>
        {d.description && <p className="font-body-medium text-small text-secondary">{d.description}</p>}
        <div className="flex items-center gap-1 font-caption text-caption text-secondary">
          <Icon name="star" fill className="text-[14px] text-primary-container" />
          <span className="font-bold text-on-secondary-fixed">{d.stats.ratingCount > 0 ? formatRating(locale, d.stats.ratingAvg) : '–'}</span>
          <span>({d.stats.ratingCount})</span>
        </div>
        {d.author && (
          <div className="flex items-center gap-2 mt-1">
            <Avatar src={d.author.avatarUrl} name={d.author.displayName} size={28} />
            <span className="font-small text-small text-secondary">{t('prompts.detail.by', { name: d.author.displayName ?? '—' })}</span>
          </div>
        )}
      </header>

      <section className="rounded-2xl bg-surface-container-low p-4 flex flex-col gap-3">
        {body ? (
          <pre className="whitespace-pre-wrap font-code-preview text-code-preview text-on-secondary-fixed">{body}</pre>
        ) : (
          <p className="flex items-center gap-2 font-small text-small text-secondary">
            <Icon name="lock" />
            {d.kind === 'closed_recipe' ? t('prompts.detail.closedNote') : t('prompts.detail.locked')}
          </p>
        )}
        {d.variables.length > 0 && (
          <div className="flex flex-wrap gap-1.5" aria-label={t('prompts.detail.variables')}>
            {d.variables.map((v, i) => (
              <code key={i} className="px-2 py-0.5 rounded-md bg-surface-container text-caption">
                {`[${v.key ?? v.name ?? v.label ?? i}]`}
              </code>
            ))}
          </div>
        )}
      </section>

      <div className="flex gap-2">
        <Button variant="secondary" size="md" icon={d.me?.saved ? 'bookmark' : 'bookmark_border'} onClick={() => void toggleSave()}>
          {d.me?.saved ? t('prompts.detail.unsave') : t('prompts.detail.save')}
        </Button>
        <Button variant="ghost" size="md" icon="flag" onClick={() => setReportOpen(true)}>
          {t('prompts.report.title')}
        </Button>
      </div>

      {d.me?.canRate ? (
        <section className="flex items-center gap-2" aria-label={t('prompts.rate.title')}>
          <span className="font-small-bold text-small-bold">{t('prompts.rate.title')}</span>
          {[1, 2, 3, 4, 5].map((s) => (
            <button key={s} type="button" className="w-10 h-10 -mx-1 flex items-center justify-center" aria-label={String(s)} onClick={() => void rate(s)}>
              <Icon name="star" fill={s <= (d.me?.myRating ?? 0)} className="text-[24px] text-primary-container" />
            </button>
          ))}
        </section>
      ) : (
        authed && !d.me?.isAuthor && <p className="font-caption text-caption text-secondary">{t('prompts.rate.needCopy')}</p>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="font-title-md text-title-md text-on-secondary-fixed">{t('prompts.comments.title')}</h2>
        <div className="flex gap-2 overflow-x-auto">
          {KINDS.map((k) => (
            <Chip key={k} selected={kind === k} onClick={() => setKind(k)}>
              {t(`prompts.comments.${k}`)}
            </Chip>
          ))}
        </div>
        {d.me && !d.me.canComment ? (
          <p className="font-caption text-caption text-secondary">{t('prompts.comments.cantYet')}</p>
        ) : (
          <div className="flex flex-col gap-2">
            <TextArea id="prompt-comment" value={text} onChange={(e) => setText(e.target.value)} placeholder={t('prompts.comments.placeholder')} maxLength={2000} rows={2} />
            <div className="flex gap-2">
              <Button size="md" loading={sending} disabled={!text.trim()} onClick={() => void postComment()}>
                {t('prompts.comments.send')}
              </Button>
              {d.me?.canAddResult ? (
                <>
                  <Button size="md" variant="secondary" icon="add_photo_alternate" onClick={() => fileRef.current?.click()}>
                    {t('prompts.result.add')}
                  </Button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void addResult(f);
                      e.target.value = '';
                    }}
                  />
                </>
              ) : (
                authed && <span className="self-center font-caption text-caption text-secondary">{t('prompts.result.needCopy')}</span>
              )}
            </div>
          </div>
        )}
        {comments.data && comments.data.items.length === 0 && <p className="font-small text-small text-secondary">{t('prompts.comments.empty')}</p>}
        <ul className="flex flex-col gap-3">
          {comments.data?.items.map((c) => (
            <li key={c.id} className="flex gap-2.5">
              <Avatar src={c.user.avatarUrl} name={c.user.displayName} size={32} />
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <div className="flex items-center gap-2 font-caption text-caption text-secondary">
                  <span className="font-small-bold text-on-secondary-fixed">{c.user.displayName ?? '—'}</span>
                  {c.isAuthor && <span className="px-1.5 rounded bg-primary-container text-on-secondary-fixed">{t('prompts.comments.author')}</span>}
                  <span>{formatDate(locale, c.createdAt)}</span>
                </div>
                {c.text && <p className="font-body-medium text-small break-words">{c.text}</p>}
                {c.mediaUrl && <Media url={c.mediaUrl} className="w-40 rounded-xl" />}
                {c.mediaFromPromtis && <span className="font-caption text-caption text-[#0A966C]">{t('prompts.comments.fromPromtis')}</span>}
                {c.status !== 'visible' && c.isMine && (
                  <span className="font-caption text-caption text-secondary">
                    {c.status === 'pending' ? t('prompts.comments.pending') : t('prompts.comments.rejected')}
                    {c.statusReason ? `: ${c.statusReason}` : ''}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {similar.data && similar.data.items.length > 0 && (
        <section className="flex flex-col gap-3">
          <h2 className="font-title-md text-title-md text-on-secondary-fixed">{t('prompts.detail.similar')}</h2>
          {similar.data.items.map((p) => (
            <PromptCard key={p.id} variant="row" prompt={toCard(p)} href={href(locale, `/prompts/${p.slug ?? p.id}`)} />
          ))}
        </section>
      )}

      <div className="fixed bottom-0 inset-x-0 p-margin bg-background/95 backdrop-blur flex gap-3">
        {d.kind === 'free' || d.me?.purchased || d.me?.isAuthor ? (
          <Button block icon="content_copy" onClick={() => void copy()}>
            {t('prompts.detail.copy')}
          </Button>
        ) : d.kind === 'open_paid' ? (
          <Link
            href={href(locale, `/prompts/${d.slug ?? d.id}/buy`)}
            className="flex-1 h-[52px] rounded-[16px] bg-primary-container text-on-secondary-fixed font-title-md text-body-medium flex items-center justify-center"
          >
            {t('prompts.detail.buy', { price })}
          </Link>
        ) : (
          <Link
            href={href(locale, '/create')}
            className="flex-1 h-[52px] rounded-[16px] bg-primary-container text-on-secondary-fixed font-title-md text-body-medium flex items-center justify-center"
          >
            {t('prompts.detail.run')}
          </Link>
        )}
      </div>

      <BottomSheet open={reportOpen} onClose={() => setReportOpen(false)} title={t('prompts.report.title')}>
        <div className="flex flex-col gap-2">
          {REASONS.map((r) => (
            <Button key={r} variant="secondary" block onClick={() => void report(r)}>
              {t(`prompts.report.${r}`)}
            </Button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}
