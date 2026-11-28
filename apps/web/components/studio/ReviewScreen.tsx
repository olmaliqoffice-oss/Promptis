'use client';

import { useState } from 'react';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { Button, ButtonLink, Card, Icon, SkeletonList } from '../ui';
import { cn } from '../ui/cn';
import { Frame, WithProject } from './Frame';
import { errCode, useProject, type Music, type Project, type Quote, type Template, type Voice, type VideoFormat } from './studio';

const FORMATS: { value: VideoFormat; icon: string; label: string }[] = [
  { value: '9:16', icon: 'smartphone', label: '9:16 Reels' },
  { value: '1:1', icon: 'aspect_ratio', label: '1:1' },
  { value: '4:5', icon: 'crop_portrait', label: '4:5' },
  { value: '16:9', icon: 'tv', label: '16:9' },
];

/** 6/6 — Ko'rib chiqish: format, summary, price vs balance, generate. */
export function ReviewScreen() {
  const p = useProject();
  return <WithProject p={p}>{(project) => <Review project={project} p={p} />}</WithProject>;
}

function Review({ project, p }: { project: Project; p: ReturnType<typeof useProject> }) {
  const t = useT();
  const locale = useLocale();
  const { refresh } = useSession();
  const quote = useApi<Quote>(`/studio/projects/${project.id}/quote`);
  const templates = useApi<{ items: Template[] }>('/studio/templates');
  const voices = useApi<{ items: Voice[] }>(`/studio/voices?language=${project.language.slice(0, 2)}`);
  const music = useApi<{ items: Music[] }>('/studio/music');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const q = quote.data;
  const tpl = templates.data?.items.find((x) => x.id === (project.templateId ?? q?.templateId));
  const voice = voices.data?.items.find((x) => x.id === project.voiceId) ?? voices.data?.items.find((x) => x.recommended);
  const track = music.data?.items.find((x) => x.id === project.musicId);
  const none = t('studio.review.none');

  async function setFormat(format: VideoFormat) {
    await p.patch({ format });
  }

  async function create() {
    setBusy(true);
    setError(null);
    try {
      await p.post('/generate');
      void refresh();
      p.go(`/create/${project.id}/progress`);
    } catch (e) {
      setError(errCode(e) === 'INSUFFICIENT_FUNDS' || errCode(e) === '402' ? t('studio.review.insufficient') : errCode(e) === 'SCRIPT_REQUIRED' ? t('studio.review.needScript') : t('common.error'));
      void quote.reload();
    } finally {
      setBusy(false);
    }
  }

  const summary = (label: string, value: string, step: string) => (
    <div className="flex items-center justify-between py-2">
      <span className="font-small text-small text-secondary">{label}</span>
      <span className="flex items-center gap-2">
        <span className="font-small-bold text-small-bold text-on-secondary-fixed">{value}</span>
        <button type="button" className="w-10 h-10 -m-2 flex items-center justify-center" aria-label={t('studio.review.edit')} onClick={() => p.go(`/create/${project.id}/${step}`)}>
          <Icon name="edit" className="text-[18px] text-secondary" />
        </button>
      </span>
    </div>
  );

  return (
    <Frame
      titleKey="studio.review.title"
      step={6}
      stepLabelKey="studio.review.step"
      footer={
        !project.script || project.script.scenes.length === 0 ? (
          <div className="flex flex-col gap-2">
            <p className="font-small text-small text-error text-center">{t('studio.review.needScript')}</p>
            <Button block size="lg" icon="auto_awesome" disabled>
              {t('studio.review.create')}
            </Button>
            <ButtonLink href={href(locale, `/create/${project.id}/script`)} variant="secondary" size="lg" block>
              {t('studio.review.toScript')}
            </ButtonLink>
          </div>
        ) : q && !q.canAfford ? (
          <div className="flex flex-col gap-2">
            <p className="font-small text-small text-error text-center">{t('studio.review.insufficient')}</p>
            <ButtonLink href={href(locale, '/wallet/credits')} size="lg" block>
              {t('studio.review.topup')}
            </ButtonLink>
          </div>
        ) : (
          <Button block size="lg" icon="auto_awesome" loading={busy} disabled={!q} onClick={() => void create()}>
            {t('studio.review.create')}
          </Button>
        )
      }
    >
      <section className="flex flex-col gap-3">
        <h2 className="font-title-md text-title-md">{t('studio.review.format')}</h2>
        <div className="grid grid-cols-4 gap-2">
          {FORMATS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={project.format === f.value}
              onClick={() => void setFormat(f.value)}
              className={cn('rounded-[14px] py-3 flex flex-col items-center gap-1 border', project.format === f.value ? 'bg-primary-fixed/50 border-primary-container' : 'bg-surface-container-lowest border-line')}
            >
              <Icon name={f.icon} />
              <span className="font-small text-small">{f.label}</span>
            </button>
          ))}
        </div>
      </section>

      <Card padding="md" className="divide-y divide-line">
        {summary(t('studio.review.style'), tpl?.name ?? none, 'style')}
        {summary(t('studio.review.voice'), voice?.name ?? none, 'voice')}
        {summary(t('studio.review.music'), track?.name ?? t('studio.music.none'), 'music')}
        {summary(t('studio.review.subs'), project.subtitles.enabled ? t(`studio.music.style.${(project.subtitles.style ?? 'karaoke') as 'karaoke'}`) : t('studio.music.subsOff'), 'music')}
        <div className="flex items-center justify-between py-2">
          <span className="font-small text-small text-secondary">{t('studio.review.duration')}</span>
          <span className="font-small-bold text-small-bold">{q ? t('studio.review.seconds', { n: q.durationS }) : '…'}</span>
        </div>
      </Card>

      {quote.loading || !q ? (
        <SkeletonList rows={1} />
      ) : (
        <Card padding="md" className="flex flex-col gap-2">
          <div className="flex justify-between"><span className="text-secondary font-small text-small">{t('studio.review.price')}</span><span className="font-title-md text-title-md">● {q.price}</span></div>
          <div className="flex justify-between"><span className="text-secondary font-small text-small">{t('studio.review.balance')}</span><span className="font-small-bold text-small-bold">● {q.balance}</span></div>
          <div className="flex justify-between"><span className="text-secondary font-small text-small">{t('studio.review.after')}</span><span className={cn('font-small-bold text-small-bold', q.balanceAfter < 0 && 'text-error')}>● {q.balanceAfter}</span></div>
        </Card>
      )}
      {error ? <p className="font-small text-small text-error">{error}</p> : null}
      <div className="flex flex-col gap-2 font-small text-small text-secondary">
        <span className="flex items-center gap-2"><Icon name="schedule" className="text-[18px]" /> {t('studio.review.eta')}</span>
        <span className="flex items-center gap-2"><Icon name="verified_user" className="text-[18px]" /> {t('studio.review.refund')}</span>
      </div>
    </Frame>
  );
}
