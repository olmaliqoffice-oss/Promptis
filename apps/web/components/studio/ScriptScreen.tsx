'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { useT } from '../../lib/i18n';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { Button, Card, Icon, IconButton, TextArea, TextField } from '../ui';
import { cn } from '../ui/cn';
import { Frame, WithProject } from './Frame';
import { errCode, isAiBusy, sceneSeconds, useProject, type Project, type Quote, type Scene } from './studio';

/** 2/6 — Ssenariy: 3 hooks, editable scenes (rewrite / reorder / delete / add). */
export function ScriptScreen() {
  const p = useProject();
  return <WithProject p={p}>{(project) => <ScriptEditor project={project} p={p} />}</WithProject>;
}

function ScriptEditor({ project, p }: { project: Project; p: ReturnType<typeof useProject> }) {
  const t = useT();
  const { refresh } = useSession();
  const rerender = useSearchParams().get('rerender') === '1';
  const [script, setScript] = useState(project.script);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const quote = useApi<Quote>(rerender ? `/studio/projects/${project.id}/quote` : null);

  if (!script) {
    return (
      <Frame titleKey="studio.script.title" step={2} title={t('studio.script.step')}>
        <p className="font-body text-body text-secondary">{t('studio.script.empty')}</p>
        <Button variant="secondary" onClick={() => p.go(`/create/${project.id}/idea`)}>
          {t('studio.idea.title')}
        </Button>
      </Frame>
    );
  }

  const total = script.scenes.reduce((n, s) => n + sceneSeconds(s), 0);
  const setScene = (id: string, patch: Partial<Scene>) => setScript({ ...script, scenes: script.scenes.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
  const move = (i: number, d: -1 | 1) => {
    const next = [...script.scenes];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j]!, next[i]!];
    setScript({ ...script, scenes: next });
  };
  const addScene = () => {
    const id = `n${Date.now().toString(36)}`;
    setScript({ ...script, scenes: [...script.scenes, { id, voiceover: '', on_screen_text: '', visual: '' }].slice(0, 8) });
    setOpen(id);
  };
  const save = () => p.patch({ script: { hooks: script.hooks, chosen_hook: script.chosen_hook, scenes: script.scenes.filter((s) => s.voiceover.trim() || s.on_screen_text.trim()) } });

  async function regenerate() {
    setBusy('all');
    setError(null);
    try {
      const next = await p.post<Project>('/script');
      p.mutate(next);
      setScript(next.script);
    } catch (e) {
      setError(errCode(e) === 'SCRIPT_LIMIT' ? t('studio.script.limit') : isAiBusy(e) ? t('common.aiBusy') : t('common.error'));
    } finally {
      setBusy(null);
    }
  }

  async function rewrite(id: string) {
    setBusy(id);
    setError(null);
    try {
      await save();
      const next = await p.post<Project>(`/scenes/${id}/rewrite`);
      p.mutate(next);
      setScript(next.script);
    } catch (e) {
      setError(errCode(e) === 'SCRIPT_LIMIT' ? t('studio.script.limit') : isAiBusy(e) ? t('common.aiBusy') : t('common.error'));
    } finally {
      setBusy(null);
    }
  }

  async function next() {
    setBusy('next');
    setError(null);
    try {
      await save();
      if (rerender) {
        await p.post('/rerender');
        void refresh();
        p.go(`/create/${project.id}/progress`);
      } else {
        await p.patch({ step: 3 });
        p.go(`/create/${project.id}/style`);
      }
    } catch {
      setError(t('common.error'));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Frame
      titleKey="studio.script.title"
      step={2}
      stepLabelKey="studio.script.step"
      footer={
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between font-small text-small text-secondary">
            <span>{t('studio.script.total', { n: Math.round(total) })}</span>
            <span>{rerender ? '' : t('studio.script.free')}</span>
          </div>
          <Button block size="lg" iconAfter="arrow_forward" loading={busy === 'next'} disabled={script.scenes.length === 0} onClick={() => void next()}>
            {rerender ? t('studio.script.rerender', { n: quote.data?.rerenderPrice ?? '…' }) : t('studio.script.next')}
          </Button>
        </div>
      }
    >
      {error ? <p className="font-small text-small text-error">{error}</p> : null}

      {script.hooks.length > 0 ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="font-title-md text-title-md text-on-secondary-fixed">{t('studio.script.hook')}</h2>
            <button type="button" onClick={() => void regenerate()} disabled={busy !== null} className="inline-flex items-center gap-1 font-small-bold text-small-bold text-primary disabled:opacity-50">
              <Icon name="refresh" className="text-[18px]" /> {t('studio.script.other')}
            </button>
          </div>
          {script.hooks.map((h, i) => (
            <button
              key={`${i}-${h}`}
              type="button"
              onClick={() => setScript({ ...script, chosen_hook: i })}
              className={cn('text-left rounded-[16px] p-3 flex items-center gap-3 border', script.chosen_hook === i ? 'bg-primary-fixed/50 border-primary-container' : 'bg-surface-container-lowest border-line')}
            >
              <Icon name={script.chosen_hook === i ? 'check_circle' : 'radio_button_unchecked'} fill={script.chosen_hook === i} className="text-primary" />
              <span className="font-body text-body text-on-secondary-fixed">{h}</span>
            </button>
          ))}
        </section>
      ) : null}

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-title-md text-title-md text-on-secondary-fixed">{t('studio.script.scenes')}</h2>
          <span className="font-small text-small text-secondary">{t('studio.script.sceneCount', { n: script.scenes.length })}</span>
        </div>
        {script.scenes.map((s, i) => (
          <Card key={s.id} padding="sm" className="flex flex-col gap-2">
            <button type="button" onClick={() => setOpen(open === s.id ? null : s.id)} className="flex items-start gap-3 text-left">
              <span className="w-6 h-6 shrink-0 rounded-full bg-surface-container-high font-code-label text-code-label flex items-center justify-center">{i + 1}</span>
              <span className="flex-1 min-w-0">
                <span className="block font-body text-body text-on-secondary-fixed truncate">{s.voiceover || '…'}</span>
                {s.visual ? <span className="block font-small text-small text-secondary truncate">{t('studio.script.visual')}: {s.visual}</span> : null}
              </span>
              <span className="font-code-label text-code-label text-secondary">{Math.round(sceneSeconds(s))} s</span>
            </button>
            {open === s.id ? (
              <div className="flex flex-col gap-2 pt-1">
                <TextArea label={t('studio.script.voiceover')} rows={3} maxLength={600} value={s.voiceover} onChange={(e) => setScene(s.id, { voiceover: e.target.value })} />
                <TextField label={t('studio.script.onScreen')} maxLength={120} value={s.on_screen_text} onChange={(e) => setScene(s.id, { on_screen_text: e.target.value })} />
                <TextField label={t('studio.script.visual')} maxLength={400} value={s.visual} onChange={(e) => setScene(s.id, { visual: e.target.value })} />
                <div className="flex items-center gap-1 justify-end">
                  <Button size="sm" variant="secondary" icon="auto_fix_high" loading={busy === s.id} disabled={busy !== null} onClick={() => void rewrite(s.id)}>
                    {t('studio.script.rewrite')}
                  </Button>
                  <IconButton icon="arrow_upward" label={t('studio.script.moveUp')} onClick={() => move(i, -1)} disabled={i === 0} />
                  <IconButton icon="arrow_downward" label={t('studio.script.moveDown')} onClick={() => move(i, 1)} disabled={i === script.scenes.length - 1} />
                  <IconButton icon="delete" label={t('studio.script.delete')} onClick={() => setScript({ ...script, scenes: script.scenes.filter((x) => x.id !== s.id) })} disabled={script.scenes.length <= 1} />
                </div>
              </div>
            ) : null}
          </Card>
        ))}
        {script.scenes.length < 8 ? (
          <Button variant="secondary" size="md" icon="add" onClick={addScene}>
            {t('studio.script.addScene')}
          </Button>
        ) : null}
      </section>
    </Frame>
  );
}
