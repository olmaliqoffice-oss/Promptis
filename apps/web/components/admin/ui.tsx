'use client';

import { useEffect, useId, useState, type ReactNode } from 'react';
import { Button, EmptyState, SkeletonList, TextField, cn } from '../ui';
import type { UseApiResult } from '../../lib/useApi';
import { S } from './strings';

/** 1 240 000 (plain-space thousands, decimal comma); independent of the browser's uz ICU data */
export const nf = (n: number) => {
  const [i, f] = (Math.round(n * 100) / 100).toString().split('.');
  return i!.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (f ? `,${f}` : '');
};
export const usd = (n: number) => `$${n.toFixed(n < 1 ? 4 : 2)}`;
/** uz number formats: 1 240 000 so'm, 12,5% */
export const som = (n: number) => `${nf(Math.round(n))} so'm`;
export const pct = (n: number | null | undefined) => (n == null ? '—' : `${n.toFixed(1).replace('.', ',')}%`);
export const dur = (s: number | null) => (s == null ? '—' : s < 90 ? `${s} s` : `${Math.round(s / 60)} daq`);
export const dt = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleString('uz-UZ', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Tashkent' }) : '—';

export const TH = 'sticky top-0 z-10 bg-surface-container-lowest text-left font-small-bold text-small-bold text-muted px-3 py-2 border-b border-line whitespace-nowrap';
export const TD = 'px-3 py-2 border-b border-line text-small align-middle';

export function Table({ head, children }: { head: string[]; children: ReactNode }) {
  return (
    <div className="overflow-auto max-h-[70vh] bg-surface-container-lowest border border-line rounded-card">
      <table className="w-full border-collapse">
        <thead>
          <tr>{head.map((h) => <th key={h} className={TH}>{h}</th>)}</tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

const PILL: Record<string, string> = {
  ok: 'bg-mint-tint text-mint-ink', warn: 'bg-coral-tint text-coral', info: 'bg-blue-tint text-blue', neutral: 'bg-line text-muted',
};
export function Pill({ tone = 'neutral', children }: { tone?: keyof typeof PILL; children: ReactNode }) {
  return <span className={cn('inline-block rounded-full px-2 py-0.5 font-caption text-caption', PILL[tone])}>{children}</span>;
}
export function statusTone(s: string): keyof typeof PILL {
  if (['paid', 'done', 'approved', 'idle', 'published', 'active'].includes(s)) return 'ok';
  if (['failed', 'rejected', 'error', 'blocked', 'critical'].includes(s)) return 'warn';
  if (['working', 'requested', 'pending', 'review'].includes(s)) return 'info';
  return 'neutral';
}

/** Loading skeleton / error with retry / empty state / content, for a useApi result. */
export function Async<T>({ q, isEmpty, emptyText, children }: { q: UseApiResult<T>; isEmpty?: (d: T) => boolean; emptyText?: string; children: (d: T) => ReactNode }) {
  if (q.error && q.data === undefined)
    return <EmptyState icon="error" tint="coral" title={S.error} description={q.error.message} action={<Button size="md" onClick={() => void q.reload()}>{S.retry}</Button>} />;
  if (q.data === undefined) return <SkeletonList />;
  if (isEmpty?.(q.data)) return <EmptyState icon="inbox" title={emptyText ?? S.empty} />;
  return <>{children(q.data)}</>;
}

export function PageTitle({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 mb-4">
      <h1 className="font-title-lg text-title-lg text-on-secondary-fixed">{title}</h1>
      {actions}
    </div>
  );
}

/** Modal confirm; with `withReason` the reason (>= 3 chars) is required and passed to onConfirm. */
export function ConfirmDialog({
  open, title, description, confirmLabel = S.confirm, danger, withReason, onConfirm, onClose,
}: {
  open: boolean; title: string; description?: ReactNode; confirmLabel?: string; danger?: boolean; withReason?: boolean;
  onConfirm: (reason: string) => Promise<void> | void; onClose: () => void;
}) {
  const id = useId();
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (open) { setReason(''); setTouched(false); }
  }, [open]);
  if (!open) return null;
  const bad = withReason && reason.trim().length < 3;
  const submit = async () => {
    setTouched(true);
    if (bad) return;
    setBusy(true);
    try { await onConfirm(reason.trim()); } finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby={id} className="w-full max-w-md bg-surface-container-lowest rounded-card p-5 flex flex-col gap-3">
        <h2 id={id} className="font-section-heading text-section-heading">{title}</h2>
        {description && <div className="text-small text-secondary">{description}</div>}
        {withReason && (
          <TextField label={S.reason} value={reason} onChange={(e) => setReason(e.target.value)} error={touched && bad ? S.reasonRequired : undefined} />
        )}
        <div className="flex justify-end gap-2 pt-1">
          <Button size="md" variant="ghost" onClick={onClose} disabled={busy}>{S.cancel}</Button>
          <Button size="md" variant={danger ? 'danger' : 'primary'} onClick={() => void submit()} loading={busy}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
}

/** Hand-rolled SVG line chart. */
export function LineChart({ points, label, format = nf }: { points: { x: string; y: number }[]; label: string; format?: (n: number) => string }) {
  const W = 640, H = 160, P = 8;
  if (points.length === 0) return null;
  const max = Math.max(...points.map((p) => p.y), 1);
  const step = points.length > 1 ? (W - 2 * P) / (points.length - 1) : 0;
  const xy = points.map((p, i) => [P + i * step, H - P - (p.y / max) * (H - 2 * P)] as const);
  const d = xy.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="w-full h-40">
        <line x1={P} x2={W - P} y1={H - P} y2={H - P} stroke="#ECE6DB" />
        <path d={d} fill="none" stroke="#1F1B16" strokeWidth={2} strokeLinejoin="round" />
        {xy.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={3} fill="#1F1B16"><title>{`${points[i]!.x}: ${format(points[i]!.y)}`}</title></circle>
        ))}
      </svg>
      <figcaption className="flex justify-between font-caption text-caption text-muted">
        <span>{points[0]!.x.slice(5)}</span><span>{label} · max {format(max)}</span><span>{points[points.length - 1]!.x.slice(5)}</span>
      </figcaption>
    </figure>
  );
}

/** Numeric cell with an inline bar scaled to `max` (thin, 4px-rounded ends). */
export function BarCell({ value, max, text, color = '#2E8CFE' }: { value: number; max: number; text: string; color?: string }) {
  return (
    <div className="flex items-center gap-2 min-w-[150px]">
      <span className="tabular-nums w-24 shrink-0">{text}</span>
      <div className="h-2 flex-1 rounded-r-[4px] bg-line/50" aria-hidden>
        <div className="h-2 rounded-r-[4px]" style={{ width: `${max > 0 ? Math.max((value / max) * 100, value > 0 ? 2 : 0) : 0}%`, background: color }} />
      </div>
    </div>
  );
}
