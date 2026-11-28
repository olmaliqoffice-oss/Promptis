'use client';

import { useState } from 'react';
import { useT } from '../../lib/i18n';
import { useApi } from '../../lib/useApi';
import { Button, Card, Chip, ChipRow, Icon, SkeletonList } from '../ui';
import { cn } from '../ui/cn';
import { Frame, WithProject } from './Frame';
import { useProject, type Music, type Project } from './studio';

const STYLES = ['karaoke', 'bold', 'box', 'minimal', 'cinema'] as const;
const POSITIONS = ['bottom', 'center', 'top'] as const;
const POS_ICON = { bottom: 'vertical_align_bottom', center: 'vertical_align_center', top: 'vertical_align_top' } as const;
const SAMPLE = { karaoke: 'ENG MAZALI', bold: "LAG'MON KAFE", box: 'OSHXONA', minimal: 'Toshkent', cinema: 'Joylashuvi' } as const;

/** 5/6 — Musiqa va subtitr: background track, volume, subtitle style and position. */
export function MusicScreen() {
  const p = useProject();
  return <WithProject p={p}>{(project) => <MusicPicker project={project} p={p} />}</WithProject>;
}

function MusicPicker({ project, p }: { project: Project; p: ReturnType<typeof useProject> }) {
  const t = useT();
  const list = useApi<{ items: Music[] }>('/studio/music');
  const tracks = list.data?.items ?? [];
  const [musicId, setMusicId] = useState<string | null>(project.musicId);
  const [volume, setVolume] = useState(project.musicVolume);
  const [subs, setSubs] = useState({ enabled: project.subtitles.enabled, style: project.subtitles.style ?? 'karaoke', position: project.subtitles.position ?? 'bottom' });
  const [busy, setBusy] = useState(false);
  const mood = (m: Music) => `${Math.floor(m.durationS / 60)}:${String(m.durationS % 60).padStart(2, '0')}${m.mood ? ` · ${m.mood}` : ''}`;

  async function next() {
    setBusy(true);
    try {
      await p.patch({ musicId, musicVolume: volume, subtitles: subs, step: 6 });
      p.go(`/create/${project.id}/review`);
    } finally {
      setBusy(false);
    }
  }

  const row = (on: boolean, icon: string, title: string, sub: string, onClick: () => void) => (
    <Card padding="sm" className={cn('flex items-center gap-3 border-l-4', on ? 'border-primary-container' : 'border-transparent')}>
      <button type="button" onClick={onClick} className="flex items-center gap-3 w-full text-left" aria-pressed={on}>
        <span className="w-10 h-10 shrink-0 rounded-full bg-surface-container-high flex items-center justify-center">
          <Icon name={icon} fill />
        </span>
        <span className="flex-1 min-w-0">
          <span className="block font-title-md text-body-medium text-on-secondary-fixed">{title}</span>
          <span className="block font-small text-small text-secondary">{sub}</span>
        </span>
        {on ? <Icon name="check_circle" fill className="text-primary" /> : null}
      </button>
    </Card>
  );

  return (
    <Frame
      titleKey="studio.music.title"
      step={5}
      stepLabelKey="studio.music.step"
      title={t('studio.music.heading')}
      description={t('studio.music.desc')}
      footer={
        <Button block size="lg" iconAfter="arrow_forward" loading={busy} onClick={() => void next()}>
          {t('studio.music.next')}
        </Button>
      }
    >
      <section className="flex flex-col gap-2">
        <h2 className="font-title-md text-title-md flex items-center gap-2">
          <Icon name="music_note" /> {t('studio.music.bg')}
        </h2>
        {list.loading ? (
          <SkeletonList rows={3} />
        ) : (
          <>
            {tracks.map((m) => row(musicId === m.id, 'music_note', m.name, mood(m), () => setMusicId(m.id)))}
            {row(musicId === null, 'volume_off', t('studio.music.none'), t('studio.music.noneDesc'), () => setMusicId(null))}
          </>
        )}
        {musicId ? (
          <div className="flex items-center gap-3 pt-1">
            <Icon name="volume_down" className="text-secondary" />
            <input type="range" min={0} max={100} step={5} value={volume} onChange={(e) => setVolume(Number(e.target.value))} aria-label={t('studio.music.volume')} className="flex-1 accent-primary" />
            <Icon name="volume_up" className="text-secondary" />
            <span className="w-10 text-right font-code-label text-code-label">{volume}%</span>
          </div>
        ) : null}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-title-md text-title-md flex items-center gap-2">
          <Icon name="closed_caption" /> {t('studio.music.subs')}
        </h2>
        <ChipRow>
          <Chip selected={!subs.enabled} onClick={() => setSubs({ ...subs, enabled: false })}>
            {t('studio.music.subsOff')}
          </Chip>
          {STYLES.map((s) => (
            <Chip key={s} selected={subs.enabled && subs.style === s} onClick={() => setSubs({ ...subs, enabled: true, style: s })}>
              {t(`studio.music.style.${s}`)}
            </Chip>
          ))}
        </ChipRow>
        {subs.enabled ? (
          <>
            <div className="rounded-[16px] bg-on-secondary-fixed text-white py-6 text-center font-title-md text-title-md tracking-wide">{SAMPLE[subs.style as keyof typeof SAMPLE] ?? SAMPLE.karaoke}</div>
            <h3 className="font-small-bold text-small-bold text-on-surface-variant">{t('studio.music.position')}</h3>
            <div className="grid grid-cols-3 gap-2">
              {POSITIONS.map((pos) => (
                <button
                  key={pos}
                  type="button"
                  aria-pressed={subs.position === pos}
                  onClick={() => setSubs({ ...subs, position: pos })}
                  className={cn('rounded-[14px] py-3 flex flex-col items-center gap-1 border', subs.position === pos ? 'bg-primary-fixed/50 border-primary-container' : 'bg-surface-container-lowest border-line')}
                >
                  <Icon name={POS_ICON[pos]} />
                  <span className="font-small text-small">{t(`studio.music.pos.${pos}`)}</span>
                </button>
              ))}
            </div>
          </>
        ) : null}
      </section>
    </Frame>
  );
}
