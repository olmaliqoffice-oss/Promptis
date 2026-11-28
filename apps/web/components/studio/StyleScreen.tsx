'use client';

import { useMemo, useState } from 'react';
import { fileUrl } from '../../lib/api';
import { useT } from '../../lib/i18n';
import { useApi } from '../../lib/useApi';
import { Button, Chip, ChipRow, Icon, SkeletonList } from '../ui';
import { cn } from '../ui/cn';
import { Frame, WithProject } from './Frame';
import { useProject, type Project, type Template } from './studio';

/** 3/6 — Video uslubini tanlang: category chips + template grid with prices. */
export function StyleScreen() {
  const p = useProject();
  return <WithProject p={p}>{(project) => <StylePicker project={project} p={p} />}</WithProject>;
}

function StylePicker({ project, p }: { project: Project; p: ReturnType<typeof useProject> }) {
  const t = useT();
  const list = useApi<{ items: Template[] }>('/studio/templates');
  const [category, setCategory] = useState<string>('all');
  const [picked, setPicked] = useState<string | null>(project.templateId);
  const [busy, setBusy] = useState(false);

  const items = list.data?.items ?? [];
  const categories = useMemo(() => [...new Set(items.map((i) => i.category))], [items]);
  const shown = category === 'all' ? items : items.filter((i) => i.category === category);
  const catLabel = (c: string) => {
    const key = `studio.cat.${c}`;
    const label = t(key as Parameters<typeof t>[0]);
    return label === key ? c : label;
  };

  async function next() {
    setBusy(true);
    try {
      await p.patch({ templateId: picked ?? items[0]?.id, step: 4 });
      p.go(`/create/${project.id}/voice`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Frame
      titleKey="studio.style.title"
      step={3}
      title={t('studio.style.title')}
      description={t('studio.style.desc')}
      footer={
        <Button block size="lg" iconAfter="arrow_forward" loading={busy} disabled={!picked && items.length === 0} onClick={() => void next()}>
          {t('studio.style.next')}
        </Button>
      }
    >
      <div className="flex items-center justify-between gap-3">
        <ChipRow>
          <Chip selected={category === 'all'} onClick={() => setCategory('all')}>
            {t('studio.style.all')}
          </Chip>
          {categories.map((c) => (
            <Chip key={c} selected={category === c} onClick={() => setCategory(c)}>
              {catLabel(c)}
            </Chip>
          ))}
        </ChipRow>
        <span className="font-code-label text-code-label bg-surface-container-high rounded-full px-2 py-1">{project.format}</span>
      </div>
      {list.loading ? (
        <SkeletonList rows={4} />
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {shown.map((tp) => {
            const on = (picked ?? '') === tp.id;
            return (
              <button
                key={tp.id}
                type="button"
                onClick={() => setPicked(tp.id)}
                aria-pressed={on}
                className={cn('text-left rounded-[18px] p-2 bg-surface-container-lowest shadow-[0_1px_2px_rgba(31,27,22,0.06)] border-2', on ? 'border-primary-container' : 'border-transparent')}
              >
                <div className="relative w-full aspect-[9/16] rounded-2xl overflow-hidden bg-surface-container-high">
                  {tp.previewUrl ? <img src={fileUrl(tp.previewUrl) ?? ''} alt="" className="w-full h-full object-cover" /> : null}
                  {on ? <Icon name="check" className="absolute top-2 right-2 rounded-full bg-primary-container p-0.5" /> : null}
                  {tp.kind === 'ai_video' ? <Icon name="play_circle" className="absolute bottom-2 right-2 text-white" fill /> : null}
                </div>
                <p className="mt-2 font-title-md text-body-medium text-on-secondary-fixed truncate">{tp.name}</p>
                <p className="font-small text-small text-secondary">
                  {tp.kind === 'ai_video' ? t('studio.style.aiVideo') : t('studio.style.template')} · ● {tp.pricePer30s}
                </p>
              </button>
            );
          })}
        </div>
      )}
    </Frame>
  );
}
