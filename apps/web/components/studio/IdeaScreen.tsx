'use client';

import { useEffect, useRef, useState } from 'react';
import { API_URL, ApiError, fileUrl } from '../../lib/api';
import { useT } from '../../lib/i18n';
import { useSession } from '../../lib/session';
import { Button, Icon, Select, TextArea } from '../ui';
import { Frame, WithProject } from './Frame';
import { LANGS, errCode, isAiBusy, useProject, type Project } from './studio';

/** 1/6 — Video nima haqida? idea text, language, reference images, then the AI script. */
export function IdeaScreen() {
  const p = useProject();
  return <WithProject p={p}>{(project) => <IdeaForm project={project} p={p} />}</WithProject>;
}

function IdeaForm({ project, p }: { project: Project; p: ReturnType<typeof useProject> }) {
  const t = useT();
  const { getToken } = useSession();
  const [idea, setIdea] = useState(project.idea);
  const [language, setLanguage] = useState(project.language.slice(0, 2));
  const [images, setImages] = useState(project.inputImages);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const file = useRef<HTMLInputElement>(null);
  const synced = useRef(false);
  useEffect(() => {
    if (synced.current) return;
    synced.current = true;
    setIdea(project.idea);
  }, [project.idea]);

  async function upload(f: File) {
    const body = new FormData();
    body.append('file', f);
    const token = getToken();
    const res = await fetch(`${API_URL}/uploads`, { method: 'POST', body, headers: token ? { Authorization: `Bearer ${token}` } : {} });
    if (!res.ok) throw new ApiError(res.status, null, 'upload failed');
    const saved = (await res.json()) as { url: string };
    setImages((prev) => [...prev, saved.url].slice(0, 8));
  }

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const changed = idea.trim() !== project.idea || language !== project.language || images.length !== project.inputImages.length;
      if (!project.script || changed) {
        await p.patch({ idea: idea.trim(), language, inputImages: images });
        await p.post<unknown>('/script');
      }
      p.go(`/create/${project.id}/script`);
    } catch (e) {
      setError(errCode(e) === 'SCRIPT_LIMIT' ? t('studio.idea.limit') : isAiBusy(e) ? t('common.aiBusy') : t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Frame
      titleKey="studio.idea.title"
      step={1}
      title={t('studio.idea.title')}
      description={t('studio.idea.desc')}
      footer={
        <Button block size="lg" iconAfter="arrow_forward" loading={busy} disabled={idea.trim().length < 3} onClick={() => void submit()}>
          {busy ? t('studio.idea.writing') : t('studio.idea.cta')}
        </Button>
      }
    >
      <TextArea
        value={idea}
        onChange={(e) => setIdea(e.target.value)}
        maxLength={1500}
        rows={6}
        showCount
        placeholder={t('studio.idea.placeholder')}
        error={error}
      />
      <div className="flex items-center gap-3 flex-wrap">
        <input
          ref={file}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void upload(f).catch(() => setError(t('common.error')));
            e.target.value = '';
          }}
        />
        <Button variant="secondary" size="md" icon="add_photo_alternate" onClick={() => file.current?.click()} disabled={images.length >= 8}>
          {t('studio.idea.addImage')}
        </Button>
        {images.length > 0 ? <span className="font-small text-small text-secondary">{t('studio.idea.images', { n: images.length })}</span> : null}
      </div>
      {images.length > 0 ? (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((src) => (
            <button key={src} type="button" onClick={() => setImages((prev) => prev.filter((x) => x !== src))} className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0" aria-label={t('common.close')}>
              <img src={fileUrl(src) ?? ''} alt="" className="w-full h-full object-cover" />
              <Icon name="close" className="absolute top-0.5 right-0.5 text-[16px] bg-surface/80 rounded-full" />
            </button>
          ))}
        </div>
      ) : null}
      <Select
        label={t('studio.idea.language')}
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        options={LANGS.map((l) => ({ value: l, label: t(`studio.lang.${l}`) }))}
      />
      <div className="rounded-[20px] bg-primary-fixed/50 p-4 flex gap-3">
        <Icon name="lightbulb" className="text-primary" />
        <div>
          <p className="font-small-bold text-small-bold text-on-secondary-fixed">{t('studio.idea.tipTitle')}</p>
          <p className="font-small text-small text-on-surface-variant">{t('studio.idea.tipBody')}</p>
        </div>
      </div>
    </Frame>
  );
}
