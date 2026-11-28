'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { AppHeader, Button, ButtonLink, Chip, ChipRow, EmptyState, Icon, SkeletonList, useToast } from '../ui';
import { ACTIONS, errCode, useProfiles, type Action, type Message, type Quota } from './assistant';
import { CardView } from './CardView';

interface SendResult {
  userMessage: Message | null;
  message: Message;
  charged: number;
  quota: Quota;
}

/** Chat with the assistant: quick-action chips, structured cards, copy / regenerate / video / plan. */
export function Chat() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const toast = useToast();
  const params = useSearchParams();
  const { authedFetch } = useSession();
  const profiles = useProfiles();
  const profileId = params.get('profile') ?? profiles.active?.profile.id ?? null;
  const quota = useApi<Quota>('/assistant/quota', { auth: true });
  const history = useApi<{ items: Message[]; nextCursor: string | null }>(profileId ? `/assistant/messages?profileId=${profileId}&limit=20` : null, { auth: true });
  const [messages, setMessages] = useState<Message[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ code: string | null } | null>(null);
  const [freeLeft, setFreeLeft] = useState<number | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const autoSent = useRef(false);

  useEffect(() => {
    if (history.data) {
      setMessages(history.data.items);
      setCursor(history.data.nextCursor);
    }
  }, [history.data]);
  useEffect(() => {
    if (quota.data) setFreeLeft(quota.data.freeLeft);
  }, [quota.data]);
  useEffect(() => {
    bottom.current?.scrollIntoView?.({ block: 'end' });
  }, [messages.length, busy]);

  const send = useCallback(
    async (action?: Action, input?: string) => {
      if (!profileId || busy) return;
      setBusy(true);
      setError(null);
      try {
        const r = await authedFetch<SendResult>('/assistant/messages', { method: 'POST', body: { profileId, ...(action && action !== 'chat' ? { action } : {}), ...(input ? { text: input } : {}) } });
        setMessages((m) => [...m, ...(r.userMessage ? [r.userMessage] : []), r.message]);
        setFreeLeft(r.quota.freeLeft);
        setText('');
      } catch (e) {
        setError({ code: errCode(e) });
      } finally {
        setBusy(false);
      }
    },
    [authedFetch, busy, profileId],
  );

  // /assistant/chat?action=hooks10 (from the hub chips) fires once after history has loaded
  const wanted = params.get('action') as Action | null;
  useEffect(() => {
    if (autoSent.current || !wanted || !profileId || history.loading || !history.data) return;
    if (!(ACTIONS as readonly string[]).includes(wanted)) return;
    autoSent.current = true;
    void send(wanted);
  }, [wanted, profileId, history.loading, history.data, send]);

  async function more() {
    if (!cursor || !profileId) return;
    const older = await authedFetch<{ items: Message[]; nextCursor: string | null }>(`/assistant/messages?profileId=${profileId}&limit=20&before=${encodeURIComponent(cursor)}`);
    setMessages((m) => [...older.items, ...m]);
    setCursor(older.nextCursor);
  }

  async function regenerate(m: Message) {
    setBusy(true);
    setError(null);
    try {
      const r = await authedFetch<SendResult>(`/assistant/messages/${m.id}/regenerate`, { method: 'POST', body: {} });
      setMessages((list) => [...list, r.message]);
      setFreeLeft(r.quota.freeLeft);
    } catch (e) {
      setError({ code: errCode(e) });
    } finally {
      setBusy(false);
    }
  }

  async function toVideo(m: Message) {
    try {
      const r = await authedFetch<{ href: string }>(`/assistant/messages/${m.id}/video`, { method: 'POST', body: {} });
      router.push(href(locale, r.href));
    } catch {
      toast.error(t('common.error'));
    }
  }

  async function toPlan(m: Message) {
    try {
      const r = await authedFetch<{ added: number }>(`/assistant/messages/${m.id}/plan`, { method: 'POST', body: {} });
      toast.success(r.added > 1 ? t('assistant.chat.addedN', { n: r.added }) : t('assistant.chat.added'));
    } catch {
      toast.error(t('common.error'));
    }
  }

  async function copy(m: Message) {
    try {
      await navigator.clipboard.writeText(m.content);
      toast.success(t('assistant.chat.copied'));
    } catch {
      toast.error(t('common.error'));
    }
  }

  if (profiles.loading) return <><AppHeader variant="page" title={t('assistant.chat.title')} backHref="/assistant" /><SkeletonList className="px-margin pt-6" rows={3} /></>;
  if (!profileId)
    return (
      <>
        <AppHeader variant="page" title={t('assistant.chat.title')} backHref="/assistant" />
        <EmptyState icon="storefront" title={t('assistant.chat.noProfile')} action={<ButtonLink href={href(locale, '/assistant')} variant="primary">{t('assistant.hub.create')}</ButtonLink>} />
      </>
    );

  const paid = freeLeft !== null && freeLeft <= 0;
  const cardBubble = (m: Message) => m.role === 'assistant';
  return (
    <>
      <AppHeader variant="page" title={t('assistant.chat.title')} backHref="/assistant" />
      <div className="px-margin pt-2 pb-44 flex flex-col gap-4">
        {cursor ? (
          <button type="button" className="self-center text-small font-small-bold text-secondary underline" onClick={() => void more()}>
            {t('assistant.chat.more')}
          </button>
        ) : null}
        {history.loading ? <SkeletonList rows={3} /> : null}
        {!history.loading && messages.length === 0 && !busy ? <p className="text-center font-body-medium text-body-medium text-secondary py-10">{t('assistant.chat.empty')}</p> : null}

        {messages.map((m) =>
          cardBubble(m) ? (
            <article key={m.id} className="rounded-[20px] bg-surface-container-lowest p-4 shadow-[0_1px_2px_rgba(31,27,22,0.06)] flex flex-col gap-3" data-testid="reply">
              {m.card ? <h3 className="font-title-md text-title-md text-on-secondary-fixed">{m.card.title}</h3> : null}
              <CardView card={m.card} fallback={m.content} />
              <div className="flex flex-wrap gap-2 pt-1">
                <Chip icon="content_copy" onClick={() => void copy(m)}>{t('assistant.chat.copy')}</Chip>
                <Chip icon="refresh" disabled={busy} onClick={() => void regenerate(m)}>{t('assistant.chat.regenerate')}</Chip>
                {m.card && m.card.type !== 'chat' && m.card.type !== 'hashtags' && m.card.type !== 'bio' && m.card.type !== 'strategy' && m.card.type !== 'plan30' ? (
                  <Chip icon="movie" onClick={() => void toVideo(m)}>{t('assistant.chat.toVideo')}</Chip>
                ) : null}
                {m.card && m.card.type !== 'chat' ? <Chip icon="event" onClick={() => void toPlan(m)}>{t('assistant.chat.toPlan')}</Chip> : null}
              </div>
            </article>
          ) : (
            <div key={m.id} className="self-end max-w-[85%] rounded-2xl rounded-br-md bg-on-secondary-fixed text-on-primary px-4 py-2.5 font-body-medium text-body-medium">
              {m.content || t(`assistant.action.${m.action}` as never)}
            </div>
          ),
        )}
        {busy ? <p className="font-small text-small text-secondary animate-pulse">{t('assistant.chat.thinking')}</p> : null}
        {error ? (
          <div role="alert" className="rounded-xl bg-error-container text-on-error-container px-3 py-2 font-small text-small flex items-center justify-between gap-2">
            <span>{error.code === 'INSUFFICIENT_FUNDS' || error.code === '402' ? t('assistant.chat.noCredits') : error.code === 'AI_UNAVAILABLE' || error.code === '502' || error.code === '503' ? t('common.aiBusy') : t('common.error')}</span>
            {error.code === 'INSUFFICIENT_FUNDS' || error.code === '402' ? (
              <ButtonLink href={href(locale, '/wallet/credits')} variant="primary" size="sm">{t('assistant.chat.topUp')}</ButtonLink>
            ) : null}
          </div>
        ) : null}
        <div ref={bottom} />
      </div>

      <div className="fixed bottom-0 inset-x-0 z-30 mx-auto w-full max-w-[480px] bg-surface/90 backdrop-blur-xl px-margin pt-2 pb-safe flex flex-col gap-2 shadow-[0_-1px_8px_rgba(31,27,22,0.05)]">
        <ChipRow>
          {ACTIONS.map((a) => (
            <Chip key={a} disabled={busy} onClick={() => void send(a)}>
              {t(`assistant.action.${a}` as never)}
            </Chip>
          ))}
        </ChipRow>
        {paid ? <p className="font-small text-small text-secondary">{t('assistant.chat.paid')}</p> : null}
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) void send('chat', text.trim());
          }}
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={2000}
            placeholder={t('assistant.chat.placeholder')}
            aria-label={t('assistant.chat.placeholder')}
            className="flex-1 h-12 rounded-2xl bg-surface-container-lowest border border-line px-4 font-body-medium text-body-medium outline-none focus:border-primary-container"
          />
          <Button type="submit" size="md" aria-label={t('assistant.chat.send')} disabled={busy || !text.trim()}>
            <Icon name="send" />
          </Button>
        </form>
      </div>
    </>
  );
}
