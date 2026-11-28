'use client';

import { useRef, useState } from 'react';
import { fileUrl } from '../../lib/api';
import { useT } from '../../lib/i18n';
import { useApi } from '../../lib/useApi';
import { Button, Card, Chip, ChipRow, Icon, SkeletonList, TextField } from '../ui';
import { cn } from '../ui/cn';
import { Frame, WithProject } from './Frame';
import { LANGS, useProject, type Project, type Voice } from './studio';

const TONES = [
  { value: 'calm', key: 'studio.voice.toneCalm' },
  { value: 'lively', key: 'studio.voice.toneLively' },
  { value: 'serious', key: 'studio.voice.toneSerious' },
] as const;

function usePreview() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState<string | null>(null);
  return {
    playing,
    toggle(v: Voice) {
      if (!v.previewUrl) return;
      audio.current?.pause();
      if (playing === v.id) return setPlaying(null);
      const a = new Audio(fileUrl(v.previewUrl) ?? '');
      a.onended = () => setPlaying(null);
      audio.current = a;
      setPlaying(v.id);
      void a.play().catch(() => setPlaying(null));
    },
  };
}

function VoiceRow({ v, selected, onPick, preview }: { v: Voice; selected: boolean; onPick: () => void; preview: ReturnType<typeof usePreview> }) {
  const t = useT();
  return (
    <Card padding="sm" className={cn('flex items-center gap-3 border-2', selected ? 'border-primary-container' : 'border-transparent')}>
      <button
        type="button"
        onClick={() => preview.toggle(v)}
        disabled={!v.previewUrl}
        aria-label={t('studio.voice.listen')}
        className="w-10 h-10 shrink-0 rounded-full bg-surface-container-high flex items-center justify-center disabled:opacity-40"
      >
        <Icon name={preview.playing === v.id ? 'pause' : 'play_arrow'} fill />
      </button>
      <div className="flex-1 min-w-0">
        <p className="font-title-md text-body-medium text-on-secondary-fixed">{v.name}</p>
        <p className="font-small text-small text-secondary truncate">{v.description ?? v.tone}</p>
      </div>
      {selected ? (
        <span className="font-small-bold text-small-bold text-primary">{t('studio.voice.selected')}</span>
      ) : (
        <Button size="sm" variant="secondary" onClick={onPick}>
          {t('studio.voice.pick')}
        </Button>
      )}
    </Card>
  );
}

/** 4/6 — Ovozni tanlang: language + gender filter, recommended voices, speed and tone. */
export function VoiceScreen() {
  const p = useProject();
  return <WithProject p={p}>{(project) => <VoicePicker project={project} p={p} />}</WithProject>;
}

function VoicePicker({ project, p }: { project: Project; p: ReturnType<typeof useProject> }) {
  const t = useT();
  const lang = project.language.slice(0, 2);
  const list = useApi<{ items: Voice[] }>(`/studio/voices?language=${lang}`);
  const [gender, setGender] = useState<'all' | 'female' | 'male'>('all');
  const [picked, setPicked] = useState<string | null>(project.voiceId);
  const [speed, setSpeed] = useState(project.voiceSpeed);
  const [tone, setTone] = useState<string | null>(project.voiceTone);
  const [busy, setBusy] = useState(false);
  const preview = usePreview();

  const all = list.data?.items ?? [];
  const items = (gender === 'all' ? all : all.filter((v) => v.gender === gender)).slice(0, 5);
  const current = picked ?? all.find((v) => v.recommended)?.id ?? all[0]?.id ?? null;

  async function next() {
    setBusy(true);
    try {
      await p.patch({ voiceId: current, voiceSpeed: speed, voiceTone: tone, step: 5 });
      p.go(`/create/${project.id}/music`);
    } finally {
      setBusy(false);
    }
  }
  async function openAll() {
    await p.patch({ voiceSpeed: speed, voiceTone: tone }).catch(() => undefined);
    p.go(`/create/${project.id}/voices`);
  }

  return (
    <Frame
      titleKey="studio.voice.title"
      step={4}
      stepLabelKey="studio.voice.step"
      title={t('studio.voice.title')}
      description={t('studio.voice.desc')}
      footer={
        <Button block size="lg" iconAfter="arrow_forward" loading={busy} disabled={!current} onClick={() => void next()}>
          {t('studio.voice.next')}
        </Button>
      }
    >
      <ChipRow>
        {(['all', 'female', 'male'] as const).map((g) => (
          <Chip key={g} selected={gender === g} onClick={() => setGender(g)}>
            {g === 'all' ? t('studio.voice.recommended') : t(g === 'female' ? 'studio.voice.female' : 'studio.voice.male')}
          </Chip>
        ))}
      </ChipRow>
      {list.loading ? (
        <SkeletonList rows={4} />
      ) : items.length === 0 ? (
        <p className="font-body text-body text-secondary">{t('studio.voice.none')}</p>
      ) : (
        <div className="flex flex-col gap-2">
          {items.map((v) => (
            <VoiceRow key={v.id} v={v} selected={current === v.id} onPick={() => setPicked(v.id)} preview={preview} />
          ))}
        </div>
      )}
      <button type="button" onClick={() => void openAll()} className="self-start font-small-bold text-small-bold text-primary inline-flex items-center gap-1">
        {t('studio.voice.all', { n: all.length })} <Icon name="chevron_right" className="text-[18px]" />
      </button>
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-title-md text-title-md">{t('studio.voice.speed')}</h2>
          <span className="font-code-label text-code-label">{speed.toFixed(1)}×</span>
        </div>
        <input type="range" min={0.8} max={1.3} step={0.1} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label={t('studio.voice.speed')} className="w-full accent-primary" />
        <h2 className="font-title-md text-title-md">{t('studio.voice.tone')}</h2>
        <ChipRow>
          {TONES.map((o) => (
            <Chip key={o.value} selected={tone === o.value} onClick={() => setTone(tone === o.value ? null : o.value)}>
              {t(o.key)}
            </Chip>
          ))}
        </ChipRow>
      </section>
    </Frame>
  );
}

/** Barcha ovozlar: search + language tabs; picking a voice returns to the voice step. */
export function VoicesScreen() {
  const p = useProject();
  return <WithProject p={p}>{(project) => <AllVoices project={project} p={p} />}</WithProject>;
}

function AllVoices({ project, p }: { project: Project; p: ReturnType<typeof useProject> }) {
  const t = useT();
  const list = useApi<{ items: Voice[] }>('/studio/voices');
  const [lang, setLang] = useState<string>(project.language.slice(0, 2));
  const [q, setQ] = useState('');
  const preview = usePreview();
  const items = (list.data?.items ?? []).filter((v) => v.language === lang && v.name.toLowerCase().includes(q.trim().toLowerCase()));
  const count = (l: string) => (list.data?.items ?? []).filter((v) => v.language === l).length;

  async function pick(v: Voice) {
    await p.patch({ voiceId: v.id, language: v.language });
    p.go(`/create/${project.id}/voice`, true);
  }

  return (
    <Frame titleKey="studio.voices.title">
      <TextField value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('studio.voices.search')} aria-label={t('studio.voices.search')} />
      <ChipRow>
        {LANGS.map((l) => (
          <Chip key={l} selected={lang === l} onClick={() => setLang(l)}>
            {t(`studio.lang.${l}`)} {count(l)}
          </Chip>
        ))}
      </ChipRow>
      {list.loading ? (
        <SkeletonList rows={5} />
      ) : (
        <div className="flex flex-col gap-2">
          <p className="font-small text-small text-secondary">{t('studio.voices.count', { n: items.length })}</p>
          {items.map((v) => (
            <VoiceRow key={v.id} v={v} selected={project.voiceId === v.id} onPick={() => void pick(v)} preview={preview} />
          ))}
        </div>
      )}
      <Card padding="md" className="flex items-start gap-3 opacity-80">
        <Icon name="record_voice_over" className="text-primary" />
        <div>
          <p className="font-title-md text-body-medium">
            {t('studio.voices.own')} <span className="ml-1 rounded-full bg-secondary-container px-2 py-0.5 font-small text-small">{t('studio.voices.soon')}</span>
          </p>
          <p className="font-small text-small text-secondary">{t('studio.voices.ownDesc')}</p>
        </div>
      </Card>
    </Frame>
  );
}
