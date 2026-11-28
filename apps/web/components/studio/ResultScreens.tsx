'use client';

import { useEffect, useState } from 'react';
import { fileUrl } from '../../lib/api';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { AppHeader, Button, ButtonLink, Card, buttonClasses, EmptyState, Icon, useToast } from '../ui';
import { cn } from '../ui/cn';
import { Frame, WithProject } from './Frame';
import { errCode, useProject, type Project } from './studio';

/** Videongiz tayyorlanmoqda: polls the project every 2 s and redirects when done / failed. */
export function ProgressScreen() {
  const p = useProject();
  return <WithProject p={p}>{(project) => <Progress project={project} p={p} />}</WithProject>;
}

const STAGES = [
  { key: 'studio.progress.script', from: -1 },
  { key: 'studio.progress.images', from: 0 },
  { key: 'studio.progress.voice', from: 30 },
  { key: 'studio.progress.montage', from: 55 },
  { key: 'studio.progress.export', from: 92 },
] as const;

function Progress({ project, p }: { project: Project; p: ReturnType<typeof useProject> }) {
  const t = useT();
  const locale = useLocale();
  const { reload, go } = p;

  useEffect(() => {
    if (project.status === 'done') go(`/create/${project.id}/result`, true);
    else if (project.status === 'failed') go(`/create/${project.id}/failed`, true);
    else if (project.status === 'draft') go(`/create/${project.id}/review`, true);
  }, [project.status, project.id, go]);

  useEffect(() => {
    const id = setInterval(() => void reload(), 2000);
    return () => clearInterval(id);
  }, [reload]);

  const active = STAGES.reduce((acc, s, i) => (project.progress >= s.from ? i : acc), 0);
  return (
    <>
      <AppHeader variant="wizard" title={t('studio.progress.title')} closeHref="/create" />
      <div className="px-margin pt-6 pb-8 flex flex-col gap-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="w-20 h-20 rounded-full bg-primary-fixed flex items-center justify-center">
            <Icon name="progress_activity" className="text-[40px] text-primary animate-spin" />
          </div>
          <h1 className="font-title-lg text-title-lg">{t('studio.progress.title')}</h1>
          <p className="font-small text-small text-secondary max-w-[300px]">{t('studio.progress.hint')}</p>
        </div>
        <div className="h-2 rounded-full bg-surface-container-highest overflow-hidden" role="progressbar" aria-valuenow={project.progress} aria-valuemin={0} aria-valuemax={100}>
          <div className="h-full bg-primary-container transition-all" style={{ width: `${Math.max(project.progress, 4)}%` }} />
        </div>
        <ul className="flex flex-col gap-3">
          {STAGES.map((s, i) => {
            const state = i < active ? 'done' : i === active ? 'doing' : 'waiting';
            return (
              <li key={s.key} className="flex items-center gap-3">
                <Icon name={state === 'done' ? 'check_circle' : state === 'doing' ? 'progress_activity' : 'schedule'} fill={state === 'done'} className={cn(state === 'done' && 'text-primary', state === 'doing' && 'animate-spin', state === 'waiting' && 'text-secondary')} />
                <span className="flex-1 font-body text-body">{t(s.key)}</span>
                <span className="font-small text-small text-secondary">{t(`studio.progress.${state}`)}</span>
              </li>
            );
          })}
        </ul>
        <ButtonLink href={href(locale)} variant="secondary" size="lg" block>
          {t('studio.progress.home')}
        </ButtonLink>
      </div>
    </>
  );
}

/** Natija va Instagram materiallari: player, download/share, redo, caption/hashtags/first comment. */
export function ResultScreen() {
  const p = useProject();
  return <WithProject p={p}>{(project) => <Result project={project} p={p} />}</WithProject>;
}

function Result({ project, p }: { project: Project; p: ReturnType<typeof useProject> }) {
  const t = useT();
  const toast = useToast();
  const { refresh } = useSession();
  const [busy, setBusy] = useState(false);
  const url = fileUrl(project.outputUrl);
  const pack = project.instaPack ?? {};
  const hashtags = (pack.hashtags ?? []).map((h) => `#${h.replace(/^#/, '')}`).join(' ');

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(t('common.copied'));
    } catch {
      toast.error(t('common.error'));
    }
  };

  async function share() {
    const link = typeof window !== 'undefined' && url ? new URL(url, window.location.origin).toString() : '';
    if (navigator.share) await navigator.share({ title: project.title, url: link }).catch(() => undefined);
    else await copy(link);
  }

  async function again() {
    setBusy(true);
    try {
      await p.post('/regenerate');
      void refresh();
      p.go(`/create/${project.id}/progress`);
    } catch (e) {
      toast.error(errCode(e) === 'FREE_REGEN_USED' || errCode(e) === '429' ? t('studio.result.againUsed') : t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  const block = (label: string, text: string) =>
    text ? (
      <Card padding="md" className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <h3 className="font-small-bold text-small-bold text-on-surface-variant">{label}</h3>
          <button type="button" onClick={() => void copy(text)} className="inline-flex items-center gap-1 font-small-bold text-small-bold text-primary">
            <Icon name="content_copy" className="text-[16px]" /> {t('common.copy')}
          </button>
        </div>
        <p className="font-body text-body whitespace-pre-wrap break-words">{text}</p>
      </Card>
    ) : null;

  return (
    <Frame titleKey="studio.result.title">
      <div className="flex items-center gap-2">
        <span className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center"><Icon name="check" /></span>
        <h1 className="font-title-lg text-title-lg flex-1">{t('studio.result.ready')}</h1>
        {project.priceCredits ? <span className="font-small-bold text-small-bold text-secondary">{t('studio.result.spent', { n: `● ${project.priceCredits}` })}</span> : null}
      </div>

      <div className="mx-auto w-full max-w-[280px] rounded-[20px] overflow-hidden bg-on-secondary-fixed aspect-[9/16]">
        {url ? <video src={url} poster={fileUrl(project.coverUrl) ?? undefined} controls playsInline className="w-full h-full object-contain" /> : null}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <a href={url ?? '#'} download className={buttonClasses({ variant: 'primary', size: 'md' })}>
          <Icon name="download" size={16} /> {t('studio.result.download')}
        </a>
        <Button variant="secondary" size="md" icon="share" onClick={() => void share()}>
          {t('studio.result.share')}
        </Button>
        <Button variant="secondary" size="md" icon="refresh" loading={busy} onClick={() => void again()}>
          {t('studio.result.again')}
        </Button>
      </div>
      <Button variant="ghost" size="md" icon="edit" onClick={() => p.go(`/create/${project.id}/script?rerender=1`)}>
        {t('studio.result.edit')}
      </Button>

      <h2 className="font-title-md text-title-md">{t('studio.result.insta')}</h2>
      {block(t('studio.result.caption'), pack.caption ?? '')}
      {block(t('studio.result.hashtags'), hashtags)}
      {block(t('studio.result.firstComment'), pack.first_comment ?? '')}
      <Card padding="md" className="flex items-center gap-3">
        <Icon name="schedule" className="text-primary" />
        <div>
          <p className="font-title-md text-body-medium">{t('studio.result.bestTime')}: {t('studio.result.bestTimeValue')}</p>
          <p className="font-small text-small text-secondary">{t('studio.result.bestTimeNote')}</p>
        </div>
      </Card>
      <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" className={buttonClasses({ variant: 'ink', size: 'lg', block: true })}>
        <Icon name="photo_camera" size={20} /> {t('studio.result.openInsta')}
      </a>
    </Frame>
  );
}

/** Video chiqmadi: refund notice, retry, support. */
export function FailedScreen() {
  const p = useProject();
  return <WithProject p={p}>{(project) => <Failed project={project} p={p} />}</WithProject>;
}

function Failed({ project, p }: { project: Project; p: ReturnType<typeof useProject> }) {
  const t = useT();
  const locale = useLocale();
  const { refresh } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const code = `GEN-${project.id.replace(/-/g, '').slice(0, 4).toUpperCase()}`;

  async function retry() {
    setBusy(true);
    setError(false);
    try {
      await p.post('/generate');
      void refresh();
      p.go(`/create/${project.id}/progress`);
    } catch {
      setError(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <AppHeader variant="wizard" title={t('studio.failed.title')} closeHref="/create" />
      <div className="px-margin pt-6 pb-8 flex flex-col gap-5">
        <EmptyState
          icon="error"
          title={t('studio.failed.title')}
          description={
            <>
              {t('studio.failed.desc')} {t('studio.failed.refunded', { n: project.priceCredits ?? 0 })}
            </>
          }
        />
        <Card padding="md" className="flex flex-col gap-2">
          <div className="flex justify-between"><span className="font-small text-small text-secondary">{t('studio.failed.state')}</span><span className="font-small-bold text-small-bold">{t('studio.failed.restored')}</span></div>
          <div className="flex justify-between"><span className="font-small text-small text-secondary">{t('studio.failed.amount')}</span><span className="font-small-bold text-small-bold">{t('studio.failed.credits', { n: project.priceCredits ?? 0 })}</span></div>
          <div className="flex justify-between"><span className="font-small text-small text-secondary">{t('studio.failed.code')}</span><span className="font-code-label text-code-label">{code}</span></div>
        </Card>
        {error ? <p className="font-small text-small text-error">{t('common.error')}</p> : null}
        <Button size="lg" block icon="replay" loading={busy} onClick={() => void retry()}>
          {t('studio.failed.retry')}
        </Button>
        <ButtonLink href={href(locale, '/help')} variant="secondary" size="lg" block icon="support_agent">
          {t('studio.failed.support')}
        </ButtonLink>
        <p className="font-small text-small text-secondary text-center">{t('studio.failed.support24')}</p>
      </div>
    </>
  );
}
