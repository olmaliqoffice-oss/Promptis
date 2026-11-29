'use client';

import { useId, useState, type ReactNode } from 'react';
import { Icon, cn } from '../ui';
import { S } from './strings';
import { nf, pct } from './ui';

/** Fixed categorical brand order (validated for CVD). Mint/amber are < 3:1 on white: always direct-label values. */
export const C = { blue: '#2E8CFE', coral: '#FE5A35', mint: '#1FBF95', violet: '#7C5CFF', amber: '#E0A800' } as const;
export const SERIES = [C.blue, C.coral, C.mint, C.violet, C.amber] as const;
const INK = '#1F1B16';
const MUTED = '#6F675C';
const GRID = '#ECE6DB';

export type TableData = { head: string[]; rows: (string | number)[][] };

/** compact so'm/number: 1 240 000 -> 1,2 mln */
export function compact(n: number): string {
  const a = Math.abs(n);
  const f = (v: number, u: string) => `${(Math.round(v * 10) / 10).toString().replace('.', ',')} ${u}`;
  if (a >= 1e9) return f(n / 1e9, 'mlrd');
  if (a >= 1e6) return f(n / 1e6, 'mln');
  if (a >= 1e4) return f(n / 1e3, 'ming');
  return nf(Math.round(n * 100) / 100);
}

/** Round a max up to a "nice" tick (1, 2, 2.5, 5 × 10^k). */
export function niceMax(v: number): number {
  if (v <= 0) return 1;
  const e = 10 ** Math.floor(Math.log10(v));
  const m = v / e;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e;
}

export function Empty({ text = S.empty0 }: { text?: string }) {
  return (
    <div className="flex items-center gap-3 rounded-tile border border-dashed border-line px-4 py-6 text-small text-muted">
      <Icon name="insights" size={20} />
      <span>{text}</span>
    </div>
  );
}

/** Card with title, optional legend and a "Jadval" toggle that swaps the chart for exact numbers. */
export function ChartCard({
  title, sub, table, legend, className, children, right,
}: { title: string; sub?: string; table?: TableData; legend?: { label: string; color: string }[]; className?: string; children: ReactNode; right?: ReactNode }) {
  const [asTable, setAsTable] = useState(false);
  return (
    <section className={cn('rounded-card border border-line bg-surface-container-lowest p-5 flex flex-col gap-3 min-w-0', className)} aria-label={title}>
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-small-bold text-small-bold text-ink">{title}</h2>
          {sub && <p className="font-caption text-caption text-muted">{sub}</p>}
        </div>
        <div className="flex items-center gap-3 shrink-0">
          {right}
          {table && (
            <button
              type="button"
              aria-pressed={asTable}
              onClick={() => setAsTable((v) => !v)}
              className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 h-7 font-caption text-caption text-muted hover:bg-line"
            >
              <Icon name={asTable ? 'bar_chart' : 'table_rows'} size={14} />
              {asTable ? S.chart : S.table}
            </button>
          )}
        </div>
      </header>
      {legend && legend.length > 1 && (
        <ul className="flex flex-wrap gap-x-4 gap-y-1 font-caption text-caption text-muted">
          {legend.map((l) => (
            <li key={l.label} className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-[3px]" style={{ background: l.color }} aria-hidden />
              {l.label}
            </li>
          ))}
        </ul>
      )}
      {asTable && table ? <DataTable data={table} /> : children}
    </section>
  );
}

export function DataTable({ data }: { data: TableData }) {
  return (
    <div className="max-h-72 overflow-auto rounded-tile border border-line">
      <table className="w-full border-collapse text-small">
        <thead>
          <tr>{data.head.map((h) => <th key={h} className="sticky top-0 bg-surface-container-lowest text-left px-3 py-1.5 font-small-bold text-small-bold text-muted border-b border-line">{h}</th>)}</tr>
        </thead>
        <tbody>
          {data.rows.map((r, i) => (
            <tr key={i}>{r.map((c, j) => <td key={j} className={cn('px-3 py-1.5 border-b border-line tabular-nums', j > 0 && 'text-right')}>{c}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Tooltip bubble positioned by percentage inside a relative wrapper. */
function Tip({ x, y, children }: { x: number; y: number; children: ReactNode }) {
  return (
    <div
      role="status"
      className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-tile bg-ink px-2.5 py-1.5 font-caption text-caption text-white shadow-md"
      style={{ left: `${Math.min(88, Math.max(12, x))}%`, top: `${y}%` }}
    >
      {children}
    </div>
  );
}

/** Single-series time chart: 2px line, recessive grid, crosshair + tooltip, focusable columns. */
export function TimeChart({
  points, color, format, label, height = 150,
}: { points: { x: string; y: number }[]; color: string; format: (n: number) => string; label: string; height?: number }) {
  const W = 600, H = height, L = 46, R = 8, T = 10, B = 22;
  const [hi, setHi] = useState<number | null>(null);
  const max = niceMax(Math.max(...points.map((p) => p.y), 0));
  const n = points.length;
  const X = (i: number) => (n === 1 ? (L + W - R) / 2 : L + (i * (W - L - R)) / (n - 1));
  const Y = (v: number) => T + (1 - v / max) * (H - T - B);
  const d = points.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
  const ticks = [0, max / 2, max];
  const every = Math.max(1, Math.ceil(n / 8));
  const h = hi == null ? null : points[hi]!;
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="w-full block" style={{ height }}>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} stroke={GRID} strokeWidth={1} />
            <text x={L - 6} y={Y(t) + 3.5} textAnchor="end" fontSize={10.5} fill={MUTED}>{compact(t)}</text>
          </g>
        ))}
        {points.map((p, i) => i % every === 0 && (
          <text key={p.x} x={X(i)} y={H - 6} textAnchor="middle" fontSize={10.5} fill={MUTED}>{p.x.slice(5).replace('-', '.')}</text>
        ))}
        <path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
        {n === 1 && <circle cx={X(0)} cy={Y(points[0]!.y)} r={4} fill={color} />}
        {hi != null && (
          <g>
            <line x1={X(hi)} x2={X(hi)} y1={T} y2={H - B} stroke={INK} strokeOpacity={0.25} strokeWidth={1} />
            <circle cx={X(hi)} cy={Y(points[hi]!.y)} r={4.5} fill="#fff" stroke={color} strokeWidth={2} />
          </g>
        )}
        {points.map((p, i) => (
          <rect
            key={p.x}
            x={X(i) - (W - L - R) / Math.max(n - 1, 1) / 2}
            y={0}
            width={(W - L - R) / Math.max(n - 1, 1)}
            height={H}
            fill="transparent"
            tabIndex={0}
            role="img"
            aria-label={`${p.x}: ${format(p.y)}`}
            onMouseEnter={() => setHi(i)}
            onMouseLeave={() => setHi(null)}
            onFocus={() => setHi(i)}
            onBlur={() => setHi(null)}
          />
        ))}
      </svg>
      {h && hi != null && <Tip x={(X(hi) / W) * 100} y={(Y(h.y) / H) * 100 - 3}>{h.x.slice(5).replace('-', '.')} · <b>{format(h.y)}</b></Tip>}
    </div>
  );
}

/** 7-point sparkline (thin, no axes). */
export function Spark({ values, color = C.blue, label }: { values: number[]; color?: string; label: string }) {
  const W = 96, H = 28;
  const max = Math.max(...values, 0);
  const min = Math.min(...values, 0);
  const span = max - min || 1;
  const n = values.length;
  if (n === 0) return null;
  const X = (i: number) => 2 + (n === 1 ? (W - 4) / 2 : (i * (W - 4)) / (n - 1));
  const Y = (v: number) => H - 3 - ((v - min) / span) * (H - 6);
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="w-24 h-7 shrink-0">
      <path d={d} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={X(n - 1)} cy={Y(values[n - 1]!)} r={2.5} fill={color} />
    </svg>
  );
}

/** Δ vs previous period: arrow + sign + %, status colour only together with icon and text. */
export function Delta({ cur, prev, inverse }: { cur: number; prev: number; inverse?: boolean }) {
  if (prev === 0 && cur === 0) return <span className="font-caption text-caption text-muted">oldingi davr: 0</span>;
  if (prev === 0) return <span className="inline-flex items-center gap-0.5 font-caption text-caption text-muted"><Icon name="fiber_new" size={14} />yangi</span>;
  const p = ((cur - prev) / prev) * 100;
  const up = p > 0;
  const flat = Math.abs(p) < 0.05;
  const good = flat ? null : inverse ? !up : up;
  const tone = good === null ? 'text-muted' : good ? 'text-mint-ink' : 'text-coral';
  const sign = flat ? '' : up ? '+' : '−';
  return (
    <span className={cn('inline-flex items-center gap-0.5 whitespace-nowrap font-caption text-caption', tone)} aria-label={`oldingi davrga nisbatan ${sign}${Math.abs(p).toFixed(1)} foiz`}>
      <Icon name={flat ? 'trending_flat' : up ? 'arrow_upward' : 'arrow_downward'} size={14} />
      {sign}{pct(Math.abs(p))}
      <span className="text-muted ml-1 whitespace-nowrap">oldingisiga nisbatan</span>
    </span>
  );
}

export function HeroTile({
  label, value, sub, cur, prev, inverse, spark, color, icon,
}: { label: string; value: string; sub?: string; cur: number; prev: number; inverse?: boolean; spark: number[]; color: string; icon: string }) {
  return (
    <div className="rounded-card border border-line bg-surface-container-lowest p-5 flex flex-col gap-2 min-w-0">
      <div className="flex items-center gap-2 text-muted font-caption text-caption">
        <span className="h-6 w-6 rounded-md grid place-items-center" style={{ background: `${color}22`, color: INK }} aria-hidden><Icon name={icon} size={16} /></span>
        {label}
      </div>
      <span className="font-title-lg text-[26px] leading-9 font-bold text-ink tabular-nums whitespace-nowrap">{value}</span>
      <div className="flex items-end justify-between gap-2">
        <div className="flex flex-col gap-0.5 min-w-0">
          <Delta cur={cur} prev={prev} inverse={inverse} />
          {sub && <span className="font-caption text-caption text-muted">{sub}</span>}
        </div>
        <Spark values={spark} color={color} label={`${label}: oxirgi ${spark.length} kun`} />
      </div>
    </div>
  );
}

/** Margin gauge: half-ring, status = icon + label + colour. */
export function MarginGauge({ value }: { value: number | null }) {
  if (value == null) return <Empty text="Marja daromad paydo bo'lgach hisoblanadi" />;
  const v = Math.max(0, Math.min(100, value));
  const R = 70, cx = 90, cy = 88;
  const pt = (a: number) => [cx + R * Math.cos(Math.PI - a), cy - R * Math.sin(Math.PI - a)] as const;
  const [x1, y1] = pt(0);
  const [x2, y2] = pt(Math.PI);
  const [vx, vy] = pt((v / 100) * Math.PI);
  const status = value >= 50 ? { icon: 'check_circle', label: 'Yaxshi', color: C.mint, text: 'text-mint-ink' } : value >= 25 ? { icon: 'warning', label: 'Diqqat', color: C.amber, text: 'text-ink' } : { icon: 'error', label: 'Xavfli', color: C.coral, text: 'text-coral' };
  return (
    <div className="flex flex-col items-center gap-1">
      <svg viewBox="0 0 180 104" className="w-full max-w-[220px]" role="img" aria-label={`Yalpi marja ${pct(value)}`}>
        <path d={`M${x1},${y1} A${R},${R} 0 0 1 ${x2},${y2}`} fill="none" stroke={GRID} strokeWidth={12} strokeLinecap="round" />
        {v > 0 && <path d={`M${x1},${y1} A${R},${R} 0 0 1 ${vx},${vy}`} fill="none" stroke={status.color} strokeWidth={12} strokeLinecap="round" />}
        <text x={cx} y={cy - 8} textAnchor="middle" fontSize={26} fontWeight={700} fill={INK}>{pct(value)}</text>
        <text x={cx - R} y={cy + 14} textAnchor="middle" fontSize={10} fill={MUTED}>0</text>
        <text x={cx + R} y={cy + 14} textAnchor="middle" fontSize={10} fill={MUTED}>100</text>
      </svg>
      <span className={cn('inline-flex items-center gap-1 font-small-bold text-small-bold', status.text)}><Icon name={status.icon} size={16} />{status.label}</span>
    </div>
  );
}

const FUNNEL_LABEL: Record<string, string> = {
  registered: "Ro'yxatdan o'tdi",
  onboarded: 'Onboardingni tugatdi',
  usedPrompt: 'Prompt nusxaladi / sotib oldi',
  video: 'Video yaratdi',
  paid: "To'lov qildi",
};
export const funnelLabel = (k: string) => FUNNEL_LABEL[k] ?? k;

/** Stepped horizontal funnel; width = share of the first step, annotated with step conversion. */
export function Funnel({ steps }: { steps: { key: string; count: number; pctOfFirst: number | null; pctOfPrev: number | null }[] }) {
  return (
    <ol className="flex flex-col gap-2">
      {steps.map((s) => {
        const w = Math.max(s.pctOfFirst ?? 0, s.count > 0 ? 2 : 0);
        return (
          <li key={s.key} className="grid grid-cols-[170px_1fr_120px] items-center gap-3" aria-label={`${funnelLabel(s.key)}: ${nf(s.count)}`}>
            <span className="text-small text-ink">{funnelLabel(s.key)}</span>
            <div className="h-6 rounded-r-[4px] bg-line/50">
              <div className="h-6 rounded-r-[4px]" style={{ width: `${w}%`, background: C.blue }} />
            </div>
            <span className="text-small tabular-nums text-ink text-right">
              <b>{nf(s.count)}</b>
              <span className="text-muted"> · {s.pctOfPrev == null ? '100%' : pct(s.pctOfPrev)}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** 100% stacked horizontal bar with 2px gaps and direct labels below. */
export function ShareBar({
  items, format, label,
}: { items: { name: string; value: number }[]; format: (n: number) => string; label: string }) {
  const total = items.reduce((a, i) => a + i.value, 0);
  const [hi, setHi] = useState<number | null>(null);
  if (total <= 0) return <Empty />;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-7 gap-0.5" role="img" aria-label={label}>
        {items.map((it, i) => (
          <div
            key={it.name}
            tabIndex={0}
            aria-label={`${it.name}: ${format(it.value)} (${pct((it.value / total) * 100)})`}
            onMouseEnter={() => setHi(i)} onMouseLeave={() => setHi(null)} onFocus={() => setHi(i)} onBlur={() => setHi(null)}
            className="h-7 first:rounded-l-[4px] last:rounded-r-[4px] outline-none focus-visible:ring-2 focus-visible:ring-ink"
            style={{ width: `${(it.value / total) * 100}%`, background: SERIES[i % SERIES.length], opacity: hi == null || hi === i ? 1 : 0.45 }}
          />
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-6 gap-y-1.5">
        {items.map((it, i) => (
          <li key={it.name} className="flex items-center gap-2 text-small">
            <span className="h-2.5 w-2.5 rounded-[3px] shrink-0" style={{ background: SERIES[i % SERIES.length] }} aria-hidden />
            <span className="flex-1 truncate">{it.name}</span>
            <span className="tabular-nums"><b>{format(it.value)}</b> <span className="text-muted">{pct((it.value / total) * 100)}</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ranked horizontal bars with a fixed value column (and optional extra text). */
export function HBars({
  rows, color = C.blue, format,
}: { rows: { key: string; label: string; value: number; extra?: ReactNode }[]; color?: string; format: (n: number) => string }) {
  const max = Math.max(...rows.map((r) => r.value), 0);
  return (
    <ul className="flex flex-col gap-2">
      {rows.map((r) => (
        <li key={r.key} className="grid grid-cols-[150px_1fr_84px_70px] items-center gap-3 text-small" title={`${r.label}: ${format(r.value)}`}>
          <span className={cn("truncate text-[13px] text-ink", r.label.includes(".") && "font-mono text-[12px]")}>{r.label}</span>
          <div className="h-3.5 rounded-r-[4px] bg-line/50">
            <div className="h-3.5 rounded-r-[4px]" style={{ width: `${max > 0 ? Math.max((r.value / max) * 100, r.value > 0 ? 1.5 : 0) : 0}%`, background: color }} />
          </div>
          <span className="tabular-nums text-right font-semibold">{format(r.value)}</span>
          <span className="text-right text-muted tabular-nums">{r.extra}</span>
        </li>
      ))}
    </ul>
  );
}

const DOW = ['Du', 'Se', 'Cho', 'Pa', 'Ju', 'Sha', 'Ya'];
const RAMP = ['#EAF3FF', '#BFDCFF', '#82B9FF', '#2E8CFE', '#1B5FB8']; // one hue, light -> dark

/** weekday × hour heatmap, one sequential hue. */
export function Heatmap({ matrix }: { matrix: number[][] }) {
  const uid = useId();
  const [hi, setHi] = useState<{ d: number; h: number } | null>(null);
  const max = Math.max(...matrix.flat(), 0);
  const CW = 24, CH = 22, L = 30, T = 4, W = L + 24 * CW, H = T + 7 * CH + 18;
  const level = (v: number) => (v <= 0 ? -1 : Math.min(4, Math.floor((v / max) * 5 - 1e-9)));
  return (
    <div className="relative">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Kun va soat bo'yicha faollik">
        {matrix.map((row, d) => (
          <g key={`${uid}${d}`}>
            <text x={L - 6} y={T + d * CH + CH / 2 + 3.5} textAnchor="end" fontSize={10.5} fill={MUTED}>{DOW[d]}</text>
            {row.map((v, h) => {
              const lv = level(v);
              return (
                <rect
                  key={h} x={L + h * CW + 1} y={T + d * CH + 1} width={CW - 2} height={CH - 2} rx={3}
                  fill={lv < 0 ? '#F4EFE6' : RAMP[lv]}
                  tabIndex={0} role="img" aria-label={`${DOW[d]} ${String(h).padStart(2, '0')}:00 — ${v} ta`}
                  onMouseEnter={() => setHi({ d, h })} onMouseLeave={() => setHi(null)} onFocus={() => setHi({ d, h })} onBlur={() => setHi(null)}
                  stroke={hi && hi.d === d && hi.h === h ? INK : 'none'} strokeWidth={1.5}
                />
              );
            })}
          </g>
        ))}
        {Array.from({ length: 8 }, (_, i) => i * 3).map((h) => (
          <text key={h} x={L + h * CW + CW / 2} y={H - 4} textAnchor="middle" fontSize={10.5} fill={MUTED}>{String(h).padStart(2, '0')}</text>
        ))}
      </svg>
      {hi && (
        <Tip x={((L + hi.h * CW + CW / 2) / W) * 100} y={((T + hi.d * CH) / H) * 100 - 2}>
          {DOW[hi.d]} {String(hi.h).padStart(2, '0')}:00 · <b>{matrix[hi.d]![hi.h]} ta</b>
        </Tip>
      )}
      <div className="mt-2 flex items-center gap-1.5 font-caption text-caption text-muted">
        kam
        {RAMP.map((c) => <span key={c} className="h-3 w-5 rounded-[3px]" style={{ background: c }} aria-hidden />)}
        ko&apos;p{max > 0 && <span className="ml-2">(eng ko&apos;pi: {nf(max)} ta / soat)</span>}
      </div>
    </div>
  );
}

export const heatTable = (m: number[][]): TableData => ({
  head: ['Kun', ...Array.from({ length: 24 }, (_, h) => String(h))],
  rows: m.map((r, d) => [DOW[d]!, ...r]),
});
