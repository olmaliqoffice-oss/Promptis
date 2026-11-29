'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Button, Chip, Icon, Skeleton, cn } from '../ui';
import { useLocale } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useAdminApi, useAdminCall, type AgentRow, type ApprovalRow, type Insights, type OfficeState, type Range } from '../../lib/adminApi';
import { C, ChartCard, Empty, Funnel, HBars, Heatmap, HeroTile, MarginGauge, ShareBar, TimeChart, funnelLabel, heatTable } from './charts';
import { S } from './strings';
import { ConfirmDialog, dt, dur, nf, pct, som, usd } from './ui';
import { useDo } from './useDo';

const PROVIDER: Record<string, string> = { stars: 'Telegram Stars', click: 'Click', payme: 'Payme', test: 'Test (sinov)' };
const PRODUCT: Record<string, string> = { packages: 'Kredit paketlari', plans: 'Obunalar (tariflar)' };
const VSTATUS: Record<string, string> = { done: 'Tayyor', failed: 'Xato', rendering: 'Render', queued: 'Navbatda', draft: 'Qoralama' };

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const WEEKDAYS = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];
function uzDate(): string {
  const t = new Date(Date.now() + 5 * 3600e3); // Tashkent wall clock, read as UTC fields
  return `${WEEKDAYS[t.getUTCDay()]}, ${t.getUTCDate()}-${MONTHS[t.getUTCMonth()]}, ${t.getUTCFullYear()}`;
}

function greeting(): string {
  const h = Number(new Date().toLocaleString('en-GB', { hour: '2-digit', hour12: false, timeZone: 'Asia/Tashkent' }));
  return h < 5 ? 'Xayrli tun' : h < 12 ? 'Xayrli tong' : h < 18 ? 'Xayrli kun' : 'Xayrli kech';
}

function PendingApprovals({ count }: { count: number | undefined }) {
  const q = useAdminApi<{ items: ApprovalRow[] }>('/admin/approvals?status=pending');
  const call = useAdminCall();
  const run = useDo();
  const [t, setT] = useState<{ a: ApprovalRow; op: 'approve' | 'reject' } | null>(null);
  const locale = useLocale();
  const items = q.data?.items.slice(0, 4) ?? [];
  return (
    <ChartCard
      title={S.nav.approvals}
      sub="Agentlar taklif qilgan amallar — sizning qaroringizni kutmoqda"
      right={<Link href={href(locale, '/admin/approvals')} className="font-caption text-caption text-muted hover:underline">Hammasi{count != null ? ` (${nf(count)})` : ''}</Link>}
      className="h-full"
    >
      {q.data === undefined ? <Skeleton className="h-24" /> : items.length === 0 ? (
        <div className="flex items-center gap-2 text-small text-muted py-6"><Icon name="task_alt" size={20} />Kutayotgan tasdiq yo&apos;q.</div>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {items.map((a) => (
            <li key={a.id} className="flex items-center gap-3 py-2">
              <div className="min-w-0 flex-1">
                <div className="text-small font-semibold truncate"><code>{a.action}</code> <span className="text-muted font-normal">→ {a.targetType} {a.targetId.slice(0, 8)}</span></div>
                <div className="font-caption text-caption text-muted truncate">{a.agentKey ?? 'tizim'} · {a.reason ?? 'sabab ko‘rsatilmagan'}</div>
              </div>
              <Button size="sm" onClick={() => setT({ a, op: 'approve' })}>Tasdiqlash</Button>
              <Button size="sm" variant="danger" onClick={() => setT({ a, op: 'reject' })}>{S.reject}</Button>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        open={!!t}
        danger={t?.op === 'reject'}
        title={t?.op === 'approve' ? 'Tasdiqlaysizmi?' : 'Rad etasizmi?'}
        description={t ? `${t.a.action} → ${t.a.targetType} ${t.a.targetId.slice(0, 8)}` : undefined}
        onClose={() => setT(null)}
        onConfirm={async () => {
          if (!t) return;
          const ok = await run(
            async () => {
              const r = await call<{ status: string; result?: string }>('POST', `/admin/approvals/${t.a.id}/${t.op}`);
              if (r.status === 'failed') throw new Error(r.result ?? S.failed);
              return r;
            },
            (r) => (r as { result?: string }).result ?? S.done,
            q.reload,
          );
          if (ok) setT(null);
        }}
      />
    </ChartCard>
  );
}

const STATUS_RING: Record<string, { ring: string; label: string }> = {
  working: { ring: C.blue, label: 'ishlayapti' },
  idle: { ring: '#CFC7B8', label: "bo'sh" },
  error: { ring: C.coral, label: 'xato' },
};

function AgentsStrip({ ins, office }: { ins: Insights; office: AgentRow[] | undefined }) {
  const locale = useLocale();
  const st = new Map((office ?? []).map((a) => [a.key, a]));
  const floors = [...new Set(ins.agents.map((a) => a.floor))].sort();
  return (
    <ChartCard
      title="Agentlar (AI ofis)"
      sub="Davr ichidagi ishga tushishlar va xarajat"
      right={<Link href={href(locale, '/admin/office')} className="font-caption text-caption text-muted hover:underline">🏢 Ofisni ochish</Link>}
      table={{ head: ['Agent', 'Qavat', 'Ishga tushish', 'Hisobot', 'Taklif', 'Xarajat'], rows: ins.agents.map((a) => [a.name, a.floor, a.runs, a.reports, a.proposals, usd(a.costUsd)]) }}
    >
      {ins.agents.length === 0 ? <Empty text="Agentlar hali yaratilmagan" /> : (
        <div className="flex flex-col gap-3">
          {floors.map((f) => (
            <div key={f} className="grid grid-cols-[64px_1fr] items-start gap-3">
              <span className="font-caption text-caption text-muted pt-3">{f}-qavat</span>
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-2">
                {ins.agents.filter((a) => a.floor === f).map((a) => {
                  const live = st.get(a.key);
                  const s = !a.enabled ? { ring: '#E5DFD3', label: "o'chiq" } : STATUS_RING[live?.status ?? 'idle'] ?? STATUS_RING.idle!;
                  return (
                    <li key={a.key} className="flex items-center gap-2.5 rounded-tile border border-line px-2.5 py-2 min-w-0" title={a.name}>
                      <span className="h-9 w-9 shrink-0 rounded-full grid place-items-center bg-paper font-small-bold text-small-bold" style={{ boxShadow: `0 0 0 2.5px ${s.ring}` }} aria-hidden>{a.name[0]}</span>
                      <div className="min-w-0">
                        <div className="text-small font-semibold truncate">{a.name}</div>
                        <div className="font-caption text-caption text-muted truncate">{s.label} · {a.runs} ta · {usd(a.costUsd)}</div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </ChartCard>
  );
}

function Grid({ children, cols }: { children: ReactNode; cols: string }) {
  return <div className={cn('grid gap-4', cols)}>{children}</div>;
}

export function DashboardScreen() {
  const locale = useLocale();
  const { user } = useSession();
  const [range, setRange] = useState<Range>('7d');
  const q = useAdminApi<Insights>(`/admin/insights?range=${range}`);
  const week = useAdminApi<Insights>('/admin/insights?range=7d');
  const office = useAdminApi<OfficeState>('/admin/office/state');
  const ins = q.data;
  const spark = (week.data ?? ins)?.series ?? [];
  const date = uzDate();

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="font-title-lg text-title-lg text-ink">{greeting()}{user?.displayName ? `, ${user.displayName}` : ''}</h1>
          <p className="font-caption text-caption text-muted first-letter:uppercase">{date} · Toshkent vaqti</p>
        </div>
        <div className="flex gap-2" role="group" aria-label="Davr">
          {(['today', '7d', '30d'] as const).map((r) => (
            <Chip key={r} selected={range === r} onClick={() => setRange(r)}>{S.range[r]}</Chip>
          ))}
        </div>
      </div>

      {q.error && !ins ? (
        <div className="rounded-card border border-line bg-surface-container-lowest p-6 flex items-center gap-3">
          <Icon name="error" className="text-coral" />
          <span className="text-small">{S.error}: {q.error.message}</span>
          <Button size="sm" onClick={() => void q.reload()}>{S.retry}</Button>
        </div>
      ) : !ins ? (
        <div className="grid grid-cols-4 gap-4">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-36 rounded-card" />)}</div>
      ) : (
        <>
          <div className="grid grid-cols-4 gap-4">
            <HeroTile label={S.kpi.revenue} icon="payments" color={C.blue} value={som(ins.kpi.revenueUzs)} cur={ins.kpi.revenueUzs} prev={ins.kpi.prev.revenueUzs} spark={spark.map((s) => s.revenueUzs)} sub="Stars so'mga aylantirilgan" />
            <HeroTile label={S.kpi.users} icon="group_add" color={C.mint} value={nf(ins.kpi.newUsers)} cur={ins.kpi.newUsers} prev={ins.kpi.prev.newUsers} spark={spark.map((s) => s.users)} />
            <HeroTile label={S.kpi.videos} icon="movie" color={C.coral} value={nf(ins.kpi.videosDone)} cur={ins.kpi.videosDone} prev={ins.kpi.prev.videosDone} spark={spark.map((s) => s.videos)} sub={`Tayyor video · xato: ${nf(ins.videos.byStatus.find((v) => v.status === 'failed')?.count ?? 0)}`} />
            <HeroTile label={S.kpi.ai} icon="memory" color={C.violet} value={usd(ins.kpi.aiCostUsd)} cur={ins.kpi.aiCostUsd} prev={ins.kpi.prev.aiCostUsd} inverse spark={spark.map((s) => s.aiCostUsd)} sub={`${nf(ins.aiCost.calls)} so'rov · xato ${pct(ins.aiCost.errorRatePct)}`} />
          </div>

          <Grid cols="grid-cols-[5fr_7fr]">
            <ChartCard title="Kotib xulosasi" sub={office.data?.brief ? dt(office.data.brief.createdAt) : undefined} className="h-full">
              {office.data === undefined ? <Skeleton className="h-20" /> : office.data.brief ? (
                <p className="text-small text-ink whitespace-pre-line leading-relaxed">{office.data.brief.text}</p>
              ) : <Empty text="Kotib hali xulosa yozmadi — agentlar hisobot topshirgach shu yerda chiqadi" />}
            </ChartCard>
            <PendingApprovals count={office.data?.pendingApprovals} />
          </Grid>

          <Grid cols="grid-cols-[1fr_240px]">
            <ChartCard
              title="Daromad va AI xarajati"
              sub="Ikki alohida grafik, umumiy kun o'qi (har birining o'z o'lchovi bor)"
              legend={[{ label: "Daromad (so'm)", color: C.blue }, { label: 'AI xarajati ($)', color: C.violet }]}
              table={{ head: ['Sana', "Daromad (so'm)", 'AI xarajati ($)'], rows: ins.series.map((s) => [s.date, nf(s.revenueUzs), usd(s.aiCostUsd)]) }}
            >
              {ins.kpi.revenueUzs === 0 && ins.kpi.aiCostUsd === 0 ? <Empty /> : (
                <div className="flex flex-col gap-1">
                  <TimeChart label="Daromad, so'm" color={C.blue} height={120} points={ins.series.map((s) => ({ x: s.date, y: s.revenueUzs }))} format={som} />
                  <TimeChart label="AI xarajati, dollar" color={C.violet} height={120} points={ins.series.map((s) => ({ x: s.date, y: s.aiCostUsd }))} format={usd} />
                </div>
              )}
            </ChartCard>
            <ChartCard title="Yalpi marja" sub="Taxminiy: daromad − AI xarajati">
              <MarginGauge value={ins.kpi.marginPct} />
            </ChartCard>
          </Grid>

          <Grid cols="grid-cols-[1fr_1fr]">
            <ChartCard
              title="Foydalanuvchi voronkasi"
              sub="Shu davrda ro'yxatdan o'tganlar bo'yicha; o'ngda — oldingi bosqichdan o'tish %"
              table={{ head: ['Bosqich', 'Soni', 'Birinchisidan', 'Oldingidan'], rows: ins.funnel.map((f) => [funnelLabel(f.key), nf(f.count), pct(f.pctOfFirst), pct(f.pctOfPrev)]) }}
            >
              {ins.funnel[0]!.count === 0 ? <Empty text="Shu davrda yangi foydalanuvchi yo'q" /> : <Funnel steps={ins.funnel} />}
            </ChartCard>
            <ChartCard
              title="Daromad manbalari"
              sub="So'm ekvivalentida, sinov to'lovlarsiz ulushlar"
              table={{
                head: ['Kesim', 'Nomi', "To'lovlar", "So'm"],
                rows: [
                  ...ins.revenueByProvider.map((r) => ['Kanal', PROVIDER[r.provider] ?? r.provider, r.payments, nf(r.uzs)]),
                  ...ins.revenueByProduct.items.map((r) => ['Mahsulot', PRODUCT[r.product] ?? r.product, r.payments, nf(r.uzs)]),
                  ['Marketplace', 'Prompt sotuvlari (kredit)', ins.revenueByProduct.marketplace.purchases, nf(ins.revenueByProduct.marketplace.credits)],
                ],
              }}
            >
              <div className="flex flex-col gap-5">
                <div>
                  <h3 className="font-caption text-caption text-muted mb-1.5">Kanal bo&apos;yicha</h3>
                  <ShareBar label="Daromad kanallar bo'yicha" format={som} items={ins.revenueByProvider.filter((r) => r.provider !== 'test').map((r) => ({ name: PROVIDER[r.provider] ?? r.provider, value: r.uzs }))} />
                </div>
                <div>
                  <h3 className="font-caption text-caption text-muted mb-1.5">Mahsulot bo&apos;yicha</h3>
                  <ShareBar label="Daromad mahsulot bo'yicha" format={som} items={ins.revenueByProduct.items.map((r) => ({ name: PRODUCT[r.product] ?? r.product, value: r.uzs }))} />
                </div>
                <p className="font-caption text-caption text-muted">
                  Marketplace: {nf(ins.revenueByProduct.marketplace.purchases)} ta prompt sotuvi · {nf(ins.revenueByProduct.marketplace.credits)} kredit (kredit orqali, alohida hisoblanadi)
                </p>
              </div>
            </ChartCard>
          </Grid>

          <Grid cols="grid-cols-[1fr_1fr]">
            <ChartCard
              title="AI xarajati (vazifa bo'yicha)"
              sub="Qiymat · xato ulushi"
              table={{ head: ['Vazifa', "So'rovlar", 'Xato', 'Xato %', 'Xarajat'], rows: ins.aiCost.byTask.map((r) => [r.task, nf(r.calls), nf(r.errors), pct(r.errorRatePct), usd(r.costUsd)]) }}
            >
              {ins.aiCost.byTask.length === 0 ? <Empty text="Hali AI so'rovlari yo'q" /> : (
                <div className="flex flex-col gap-4">
                  <HBars
                    color={C.violet}
                    format={usd}
                    rows={ins.aiCost.byTask.map((r) => ({
                      key: r.task, label: r.task, value: r.costUsd,
                      extra: (r.errorRatePct ?? 0) > 0 ? <span className="inline-flex items-center gap-0.5 text-coral"><Icon name="error" size={13} />{pct(r.errorRatePct)}</span> : <span>{r.calls} ta</span>,
                    }))}
                  />
                  <div className="border-t border-line pt-3 flex flex-wrap gap-x-5 gap-y-1 font-caption text-caption text-muted">
                    {ins.aiCost.byProvider.map((p) => <span key={p.provider}><b className="text-ink">{p.provider}</b> {usd(p.costUsd)} · {nf(p.calls)} ta · xato {pct(p.errorRatePct)}</span>)}
                  </div>
                </div>
              )}
            </ChartCard>
            <ChartCard
              title="Eng ko'p ishlatilgan 5 prompt"
              sub="Nusxalash va sotib olishlar"
              legend={[{ label: 'Nusxalash', color: C.blue }, { label: 'Sotib olish', color: C.coral }]}
              table={{ head: ['Prompt', 'Nusxa', 'Sotuv'], rows: ins.topPrompts.map((p) => [p.title, p.copies, p.purchases]) }}
            >
              {ins.topPrompts.length === 0 ? <Empty text="Hali nusxalash yoki sotuv yo'q — birinchi foydalanishdan keyin shu yerda ko'rinadi" /> : (
                <TopPrompts rows={ins.topPrompts} />
              )}
            </ChartCard>
          </Grid>

          <Grid cols="grid-cols-[2fr_1fr]">
            <ChartCard title="Faollik xaritasi" sub={`Oxirgi ${ins.activity.days} kun · nusxalash, video va assistent xabarlari · Toshkent vaqti`} table={{ ...heatTable(ins.activity.matrix) }}>
              {ins.activity.total === 0 ? <Empty text="Hali faollik yo'q" /> : <Heatmap matrix={ins.activity.matrix} />}
            </ChartCard>
            <ChartCard
              title="Videolar"
              sub={`O'rtacha render: ${dur(ins.videos.avgRenderSeconds)}`}
              table={{ head: ['Holat', 'Soni'], rows: ins.videos.byStatus.map((v) => [VSTATUS[v.status] ?? v.status, v.count]) }}
            >
              {ins.videos.total === 0 ? <Empty text="Shu davrda video yaratilmagan" /> : (
                <HBars
                  color={C.coral}
                  format={nf}
                  rows={ins.videos.byStatus.map((v) => ({ key: v.status, label: VSTATUS[v.status] ?? v.status, value: v.count, extra: pct((v.count / ins.videos.total) * 100) }))}
                />
              )}
            </ChartCard>
          </Grid>

          <AgentsStrip ins={ins} office={office.data?.agents} />
        </>
      )}
    </div>
  );
}

function TopPrompts({ rows }: { rows: Insights['topPrompts'] }) {
  const max = Math.max(...rows.map((r) => r.copies + r.purchases), 1);
  return (
    <table className="w-full border-collapse text-small">
      <thead>
        <tr className="text-muted font-caption text-caption text-left">
          <th className="py-1 font-normal">Prompt</th><th className="py-1 font-normal w-[38%]">Foydalanish</th><th className="py-1 font-normal text-right">Nusxa</th><th className="py-1 font-normal text-right">Sotuv</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} className="border-t border-line">
            <td className="py-2 pr-3 max-w-[200px] truncate" title={r.title}>{r.title}</td>
            <td className="py-2 pr-3">
              <div className="flex h-3 gap-0.5" role="img" aria-label={`${r.copies} nusxa, ${r.purchases} sotuv`}>
                <div className="rounded-l-[4px]" style={{ width: `${(r.copies / max) * 100}%`, background: C.blue }} />
                {r.purchases > 0 && <div className="rounded-r-[4px]" style={{ width: `${(r.purchases / max) * 100}%`, background: C.coral }} />}
              </div>
            </td>
            <td className="py-2 text-right tabular-nums">{nf(r.copies)}</td>
            <td className="py-2 text-right tabular-nums">{nf(r.purchases)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
