'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { AppHeader, Button, Card, Chip, ChipRow, EmptyState, Icon, IconTile, SkeletonList, TextField } from '../ui';
import { ACTIONS, ACTION_ICON, errCode, useProfiles, type ProfileView, type Quota, type WizardQuestion } from './assistant';

/** Yordamchi asosiy: brand profile (6-step wizard) + "Kontent mashina" quick actions. */
export function Hub() {
  const t = useT();
  const locale = useLocale();
  const { status, loginDev } = useSession();
  const profiles = useProfiles();
  const quota = useApi<Quota>('/assistant/quota', { auth: true });
  const [creating, setCreating] = useState(false);
  const active = profiles.active;

  if (status === 'guest')
    return (
      <>
        <AppHeader variant="home" />
        <EmptyState icon="smart_toy" title={t('assistant.hub.hello')} description={t('assistant.hub.sub')} action={<Button onClick={() => void loginDev().catch(() => undefined)}>{t('common.signIn')}</Button>} />
      </>
    );
  if (profiles.loading) return <><AppHeader variant="home" /><SkeletonList className="px-margin pt-6" rows={4} /></>;

  // no profile yet, or the wizard is unfinished -> wizard
  if (creating || !active || !active.wizard.complete)
    return (
      <>
        <AppHeader variant="home" />
        {!active && !creating ? (
          <div className="px-margin pt-4 flex flex-col gap-4">
            <h1 className="font-title-lg text-title-lg text-on-secondary-fixed">{t('assistant.hub.hello')}</h1>
            <p className="font-body-medium text-body-medium text-secondary">{t('assistant.hub.sub')}</p>
            <Card className="flex items-center gap-3">
              <IconTile icon="auto_awesome" tint="coral" />
              <div className="flex-1">
                <p className="font-title-md text-title-md text-on-secondary-fixed">{t('assistant.hub.create')}</p>
                <p className="font-small text-small text-secondary">{t('assistant.hub.createSub')}</p>
              </div>
            </Card>
            <Button block size="lg" onClick={() => setCreating(true)}>
              {t('assistant.hub.create')}
            </Button>
          </div>
        ) : (
          <Wizard
            existing={active && !active.wizard.complete ? active : null}
            onDone={() => {
              setCreating(false);
              void profiles.reload();
            }}
          />
        )}
      </>
    );

  const q = quota.data;
  return (
    <>
      <AppHeader variant="home" />
      <div className="px-margin pt-4 pb-8 flex flex-col gap-5">
        <h1 className="font-title-lg text-title-lg text-on-secondary-fixed">{t('assistant.hub.hello')}</h1>

        {profiles.items.length > 1 ? (
          <ChipRow>
            {profiles.items.map((p) => (
              <Chip key={p.profile.id} selected={p.profile.id === active.profile.id} onClick={() => profiles.select(p.profile.id)}>
                {p.profile.name ?? p.profile.topic ?? '—'}
              </Chip>
            ))}
          </ChipRow>
        ) : null}

        <Card className="flex items-start gap-3">
          <IconTile icon="storefront" tint="blue" />
          <div className="flex-1 min-w-0">
            <p className="font-small-bold text-small text-secondary">{t('assistant.hub.profile')}</p>
            <p className="font-title-md text-title-md text-on-secondary-fixed truncate">{active.profile.name ?? active.profile.topic}</p>
            <p className="font-small text-small text-secondary line-clamp-2">{[active.profile.audience, active.profile.tone, active.profile.platforms.join(', ')].filter(Boolean).join(' · ')}</p>
          </div>
          <button type="button" className="text-small font-small-bold text-secondary underline" onClick={() => setCreating(true)}>
            {t('assistant.hub.create')}
          </button>
        </Card>

        {q ? (
          <p className="font-small text-small text-secondary">{q.freeLeft > 0 ? t('assistant.hub.quota', { n: q.freeLeft }) : t('assistant.hub.quotaPaid')}</p>
        ) : null}

        <section className="flex flex-col gap-3">
          <h2 className="font-title-md text-title-md text-on-secondary-fixed">{t('assistant.hub.actions')}</h2>
          <div className="grid grid-cols-2 gap-3">
            {ACTIONS.map((a) => (
              <Link key={a} href={`${href(locale, '/assistant/chat')}?profile=${active.profile.id}&action=${a}`} className="rounded-[20px] bg-surface-container-lowest p-4 flex flex-col gap-2 shadow-[0_1px_2px_rgba(31,27,22,0.06)] active:scale-[0.98] transition-transform">
                <Icon name={ACTION_ICON[a]} className="text-primary-container" />
                <span className="font-body-medium text-body-medium text-on-secondary-fixed">{t(`assistant.action.${a}` as never)}</span>
              </Link>
            ))}
          </div>
        </section>

        <div className="grid grid-cols-2 gap-3">
          <Link href={`${href(locale, '/assistant/chat')}?profile=${active.profile.id}`} className="h-12 rounded-2xl bg-on-secondary-fixed text-on-primary flex items-center justify-center gap-2 font-small-bold text-small">
            <Icon name="chat" /> {t('assistant.hub.openChat')}
          </Link>
          <Link href={href(locale, '/assistant/plan')} className="h-12 rounded-2xl bg-surface-container-lowest border border-line flex items-center justify-center gap-2 font-small-bold text-small text-on-secondary-fixed">
            <Icon name="calendar_month" /> {t('assistant.hub.openPlan')}
          </Link>
        </div>
      </div>
    </>
  );
}

/** 6 short questions, server-driven (next question = first missing field). */
export function Wizard({ existing, onDone }: { existing: ProfileView | null; onDone: () => void }) {
  const t = useT();
  const router = useRouter();
  const locale = useLocale();
  const { authedFetch } = useSession();
  const [view, setView] = useState<ProfileView | null>(existing);
  const [text, setText] = useState('');
  const [multi, setMulti] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limit, setLimit] = useState(false);

  async function ensure(): Promise<ProfileView | null> {
    if (view) return view;
    try {
      const created = await authedFetch<ProfileView>('/assistant/profiles', { method: 'POST', body: {} });
      setView(created);
      return created;
    } catch (e) {
      if (errCode(e) === 'PROFILE_LIMIT') setLimit(true);
      else setError(t('common.error'));
      return null;
    }
  }

  async function answer(value: string | string[] | number) {
    setBusy(true);
    setError(null);
    try {
      const v = await ensure();
      if (!v) return;
      const next = await authedFetch<ProfileView>(`/assistant/profiles/${v.profile.id}/answer`, { method: 'POST', body: { field: v.wizard.next?.field, value } });
      setView(next);
      setText('');
      setMulti([]);
      if (next.wizard.complete) {
        onDone();
        router.push(`${href(locale, '/assistant/chat')}?profile=${next.profile.id}`);
      }
    } catch (e) {
      setError(errCode(e) === 'WIZARD_ANSWER' ? t('assistant.wizard.invalid') : t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  // the first question is shown before any profile exists
  const question: WizardQuestion = view?.wizard.next ?? { field: 'topic', index: 1, total: 6, kind: 'text', options: ['cafe', 'beauty', 'shop', 'education', 'personal'], allowCustom: true };
  if (limit) return <EmptyState icon="lock" title={t('assistant.hub.limit')} />;
  const f = question.field;
  const optLabel = (o: string) => (f === 'postsPerWeek' ? t('assistant.wizard.opt.postsPerWeek', { n: o }) : t(`assistant.wizard.opt.${f}.${o}` as never));
  const pct = Math.round(((question.index - 1) / question.total) * 100);

  return (
    <div className="px-margin pt-4 pb-8 flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <p className="font-small-bold text-small text-secondary">{t('assistant.wizard.step', { n: question.index, total: question.total })}</p>
        <div className="h-1.5 rounded-full bg-surface-container-high overflow-hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-primary-container" style={{ width: `${pct + Math.round(100 / question.total)}%` }} />
        </div>
      </div>
      <h1 className="font-title-lg text-title-lg text-on-secondary-fixed">{t(`assistant.wizard.q.${f}` as never)}</h1>

      <ChipRow className="flex-wrap overflow-visible">
        {question.options.map((o) => {
          const selected = question.kind === 'multi' ? multi.includes(o) : false;
          const label = f === 'platforms' ? t(`assistant.wizard.opt.platforms.${o}` as never) : optLabel(o);
          return (
            <Chip
              key={o}
              selected={selected}
              disabled={busy}
              onClick={() => {
                if (question.kind === 'multi') setMulti((m) => (m.includes(o) ? m.filter((x) => x !== o) : [...m, o]));
                else void answer(f === 'postsPerWeek' ? Number(o) : f === 'topic' || f === 'audience' ? label : o);
              }}
            >
              {label}
            </Chip>
          );
        })}
      </ChipRow>

      {question.allowCustom ? (
        <TextField value={text} onChange={(e) => setText(e.target.value)} maxLength={200} placeholder={t('assistant.wizard.placeholder')} error={error} />
      ) : error ? (
        <p className="font-small text-small text-error">{error}</p>
      ) : null}

      <Button
        block
        size="lg"
        loading={busy}
        disabled={question.kind === 'multi' ? multi.length === 0 : !text.trim()}
        hidden={question.kind !== 'multi' && !question.allowCustom}
        onClick={() => void answer(question.kind === 'multi' ? multi : question.kind === 'number' ? Number(text) : text.trim())}
      >
        {question.index === question.total ? t('assistant.wizard.finish') : t('assistant.wizard.next')}
      </Button>
    </div>
  );
}
