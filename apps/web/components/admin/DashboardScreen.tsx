'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Card, Chip } from '../ui';
import { useLocale } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useAdminApi, type Metrics, type OfficeState, type Range } from '../../lib/adminApi';
import { S } from './strings';
import { Async, LineChart, PageTitle, nf, usd } from './ui';

function Kpi({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <Card bordered padding="md" className="flex flex-col gap-1">
      <span className="font-caption text-caption text-muted">{label}</span>
      <span className="font-title-lg text-title-lg">{value}</span>
      {sub && <span className="font-caption text-caption text-secondary">{sub}</span>}
    </Card>
  );
}

export function DashboardScreen() {
  const locale = useLocale();
  const [range, setRange] = useState<Range>('7d');
  const q = useAdminApi<Metrics>(`/admin/metrics?range=${range}`);
  const office = useAdminApi<OfficeState>('/admin/office/state');
  return (
    <>
      <PageTitle
        title={S.nav.dashboard}
        actions={
          <div className="flex gap-2" role="group" aria-label="Davr">
            {(['today', '7d', '30d'] as const).map((r) => (
              <Chip key={r} selected={range === r} onClick={() => setRange(r)}>{S.range[r]}</Chip>
            ))}
          </div>
        }
      />
      <Async q={q}>
        {(m) => (
          <div className="flex flex-col gap-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <Kpi label={S.kpi.revenue} value={`${nf(m.revenue.uzs)} so'm`} sub={`${nf(m.revenue.stars)} ⭐ · ${nf(m.revenue.creditsSold)} kredit`} />
              <Kpi label={S.kpi.users} value={nf(m.newUsers)} sub={`Faol: ${nf(m.activeUsers)}`} />
              <Kpi label={S.kpi.videos} value={nf(m.videos.done)} sub={`Xato: ${nf(m.videos.failed)}`} />
              <Kpi label={S.kpi.ai} value={usd(m.aiCostUsd)} sub={`${S.kpi.margin}: ${m.grossMarginPct === null ? '—' : `${m.grossMarginPct}%`}`} />
            </div>
            <Card bordered padding="md">
              <h2 className="font-small-bold text-small-bold mb-2">{S.kpi.revenue} (so'm)</h2>
              <LineChart label="Daromad" points={m.series.map((s) => ({ x: s.date, y: s.revenueUzs }))} />
            </Card>
          </div>
        )}
      </Async>
      <div className="grid md:grid-cols-2 gap-3 mt-4">
        <Card bordered padding="md">
          <h2 className="font-small-bold text-small-bold mb-1">Kotib xulosasi</h2>
          <p className="text-small text-secondary whitespace-pre-line">{office.data ? (office.data.brief?.text ?? 'Hali xulosa yo‘q') : '…'}</p>
        </Card>
        <Link href={href(locale, '/admin/approvals')} className="block">
          <Card bordered padding="md">
            <h2 className="font-small-bold text-small-bold mb-1">{S.nav.approvals}</h2>
            <p className="font-title-lg text-title-lg">{office.data ? nf(office.data.pendingApprovals) : '…'}</p>
            <p className="font-caption text-caption text-muted">kutmoqda</p>
          </Card>
        </Link>
      </div>
    </>
  );
}
