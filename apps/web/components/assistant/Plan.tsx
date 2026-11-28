'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { AppHeader, BottomSheet, Button, Card, EmptyState, Icon, IconButton, Select, SkeletonList, TextField, useToast } from '../ui';
import { FORMATS, groupByDate, localDate, monthOf, shiftMonth, type PlanFormat, type PlanItem } from './assistant';

function monthLabel(locale: string, month: string): string {
  const d = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1, 1);
  try {
    return new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(d);
  } catch {
    return month;
  }
}
function dayLabel(locale: string, date: string): string {
  const d = new Date(`${date}T00:00:00`);
  try {
    return new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short' }).format(d);
  } catch {
    return date;
  }
}

const STATUS_TINT: Record<string, string> = {
  idea: 'bg-surface-container-high text-secondary',
  script: 'bg-[#E4EEFF] text-[#1F5FBF]',
  video_ready: 'bg-[#DDF6EE] text-[#117A5C]',
  posted: 'bg-on-secondary-fixed text-on-primary',
};

/** Kontent reja: monthly calendar list, add/edit sheet, "Video yaratish", mark as posted. */
export function Plan() {
  const t = useT();
  const locale = useLocale();
  const router = useRouter();
  const toast = useToast();
  const { authedFetch } = useSession();
  const [month, setMonth] = useState(monthOf(localDate()));
  const api = useApi<{ month: string; today: string; items: PlanItem[] }>(`/assistant/plan?month=${month}`, { auth: true });
  const [sheet, setSheet] = useState<Partial<PlanItem> | null>(null);
  const items = api.data?.items ?? [];
  const today = api.data?.today ?? localDate();

  async function patch(id: string, body: Record<string, unknown>) {
    try {
      await authedFetch(`/assistant/plan/${id}`, { method: 'PATCH', body });
      await api.reload();
    } catch {
      toast.error(t('common.error'));
    }
  }
  async function remove(id: string) {
    try {
      await authedFetch(`/assistant/plan/${id}`, { method: 'DELETE' });
      await api.reload();
    } catch {
      toast.error(t('common.error'));
    }
  }
  async function makeVideo(id: string) {
    try {
      const r = await authedFetch<{ href: string }>(`/assistant/plan/${id}/video`, { method: 'POST', body: {} });
      router.push(href(locale, r.href));
    } catch {
      toast.error(t('common.error'));
    }
  }

  return (
    <>
      <AppHeader
        variant="page"
        title={t('assistant.plan.title')}
        backHref="/assistant"
        actions={<IconButton icon="add" label={t('assistant.plan.add')} onClick={() => setSheet({ date: today, time: '19:00', format: 'reels' })} />}
      />
      <div className="px-margin pt-2 pb-10 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <IconButton icon="chevron_left" label={t('assistant.plan.prev')} onClick={() => setMonth((m) => shiftMonth(m, -1))} />
          <h2 className="font-title-md text-title-md text-on-secondary-fixed capitalize">{monthLabel(locale, month)}</h2>
          <IconButton icon="chevron_right" label={t('assistant.plan.next')} onClick={() => setMonth((m) => shiftMonth(m, 1))} />
        </div>

        {api.loading ? <SkeletonList rows={4} /> : null}
        {!api.loading && items.length === 0 ? (
          <EmptyState icon="calendar_month" title={t('assistant.plan.empty')} description={t('assistant.plan.emptySub')} action={<Button onClick={() => setSheet({ date: today, time: '19:00', format: 'reels' })}>{t('assistant.plan.add')}</Button>} />
        ) : null}

        {groupByDate(items).map(([date, list]) => (
          <section key={date} className="flex flex-col gap-2" aria-label={date}>
            <h3 className={`font-small-bold text-small ${date === today ? 'text-primary-container' : 'text-secondary'}`}>
              {date === today ? `${t('assistant.plan.today')} · ` : ''}
              {dayLabel(locale, date)}
            </h3>
            {list.map((i) => (
              <Card key={i.id} className="flex flex-col gap-2" data-testid="plan-item">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-small-bold text-small text-secondary">{i.time ?? t('assistant.plan.noTime')}</span>
                  <span className="font-small-bold text-small text-on-secondary-fixed">{t(`assistant.format.${i.format}` as never)}</span>
                  <span className={`ml-auto rounded-full px-2.5 py-0.5 font-small-bold text-small ${STATUS_TINT[i.status] ?? ''}`}>{t(`assistant.status.${i.status}` as never)}</span>
                </div>
                <button type="button" className="text-left" onClick={() => setSheet(i)}>
                  <p className="font-body-medium text-body-medium text-on-secondary-fixed">{i.topic}</p>
                  {i.hook ? <p className="font-small text-small text-secondary">{i.hook}</p> : null}
                </button>
                <div className="flex gap-2 flex-wrap">
                  {i.status !== 'posted' ? (
                    <Button size="sm" variant="secondary" icon="movie" onClick={() => void makeVideo(i.id)}>{t('assistant.plan.makeVideo')}</Button>
                  ) : null}
                  {i.status !== 'posted' ? (
                    <Button size="sm" variant="secondary" icon="check_circle" onClick={() => void patch(i.id, { status: 'posted' })}>{t('assistant.plan.markPosted')}</Button>
                  ) : null}
                  <button type="button" aria-label={t('assistant.plan.delete')} className="ml-auto text-secondary" onClick={() => void remove(i.id)}>
                    <Icon name="delete" />
                  </button>
                </div>
              </Card>
            ))}
          </section>
        ))}
      </div>

      {sheet ? (
        <ItemSheet
          item={sheet}
          onClose={() => setSheet(null)}
          onSave={async (body) => {
            try {
              if (sheet.id) await authedFetch(`/assistant/plan/${sheet.id}`, { method: 'PATCH', body });
              else await authedFetch('/assistant/plan', { method: 'POST', body });
              setSheet(null);
              if (typeof body.date === 'string' && monthOf(body.date) !== month) setMonth(monthOf(body.date));
              else await api.reload();
            } catch {
              toast.error(t('common.error'));
            }
          }}
        />
      ) : null}
    </>
  );
}

function ItemSheet({ item, onClose, onSave }: { item: Partial<PlanItem>; onClose: () => void; onSave: (body: Record<string, unknown>) => Promise<void> }) {
  const t = useT();
  const [date, setDate] = useState(item.date ?? localDate());
  const [time, setTime] = useState(item.time ?? '');
  const [format, setFormat] = useState<PlanFormat>(item.format ?? 'reels');
  const [topic, setTopic] = useState(item.topic ?? '');
  const [hook, setHook] = useState(item.hook ?? '');
  const [busy, setBusy] = useState(false);
  return (
    <BottomSheet
      open
      onClose={onClose}
      title={item.id ? t('assistant.plan.title') : t('assistant.plan.add')}
      footer={
        <Button
          block
          loading={busy}
          disabled={!topic.trim() || !date}
          onClick={async () => {
            setBusy(true);
            await onSave({ date, time: time || null, format, topic: topic.trim(), hook: hook.trim() || null });
            setBusy(false);
          }}
        >
          {t('assistant.plan.save')}
        </Button>
      }
    >
      <div className="flex flex-col gap-3 pb-2">
        <TextField label={t('assistant.plan.topic')} value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={300} />
        <TextField label={t('assistant.plan.hook')} value={hook} onChange={(e) => setHook(e.target.value)} maxLength={300} />
        <div className="grid grid-cols-2 gap-3">
          <TextField label={t('assistant.plan.date')} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <TextField label={t('assistant.plan.time')} type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        </div>
        <Select
          label={t('assistant.plan.format')}
          value={format}
          onChange={(e) => setFormat(e.target.value as PlanFormat)}
          options={FORMATS.map((f) => ({ value: f, label: t(`assistant.format.${f}` as never) }))}
        />
      </div>
    </BottomSheet>
  );
}
