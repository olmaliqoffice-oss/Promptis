'use client';

import { useState } from 'react';
import { Button, Toggle } from '../ui';
import { useAdminApi, useAdminCall, type AgentRow, type AgentRun, type ApprovalRow, type AuditRow } from '../../lib/adminApi';
import { S } from './strings';
import { Async, ConfirmDialog, PageTitle, Pill, TD, Table, dt, statusTone, usd } from './ui';
import { useDo } from './useDo';

function Runs({ k }: { k: string }) {
  const q = useAdminApi<{ items: AgentRun[] }>(`/admin/agents/${k}/runs`);
  return (
    <Async q={q} isEmpty={(d) => d.items.length === 0}>
      {(d) => (
        <ul className="text-caption text-secondary flex flex-col gap-0.5 py-2">
          {d.items.map((r) => (
            <li key={r.id}>{dt(r.startedAt)} · {r.trigger} · {r.ok === null ? '…' : r.ok ? 'ok' : `xato: ${r.error ?? ''}`} · {usd(r.costUsd)}</li>
          ))}
        </ul>
      )}
    </Async>
  );
}

export function AgentsScreen() {
  const q = useAdminApi<{ items: AgentRow[] }>('/admin/agents');
  const call = useAdminCall();
  const run = useDo();
  const [open, setOpen] = useState<string | null>(null);
  const [t, setT] = useState<{ a: AgentRow; op: 'run' | 'toggle' } | null>(null);
  return (
    <>
      <PageTitle title={S.nav.agents} />
      <Async q={q} isEmpty={(d) => d.items.length === 0}>
        {(d) => (
          <Table head={['Agent', 'Qavat', 'Holat', "Oxirgi ishga tushish", 'Bugun', 'Yoqilgan', '']}>
            {d.items.flatMap((a) => [
              <tr key={a.key}>
                <td className={TD}><button type="button" className="text-left underline-offset-2 hover:underline" onClick={() => setOpen(open === a.key ? null : a.key)}>{a.name}</button><div className="font-caption text-caption text-muted">{a.role}</div></td>
                <td className={TD}>{a.floor}</td>
                <td className={TD}><Pill tone={statusTone(a.status)}>{a.status}</Pill>{a.currentTask && <div className="font-caption text-caption text-muted">{a.currentTask}</div>}</td>
                <td className={TD}>{dt(a.lastRunAt)}</td>
                <td className={TD}>{a.todayCount} ta · ≤{usd(a.dailyBudgetUsd)}</td>
                <td className={TD}><Toggle label={`${a.name} yoqish`} checked={a.enabled} onChange={() => setT({ a, op: 'toggle' })} /></td>
                <td className={TD}><Button size="sm" variant="secondary" disabled={!a.enabled} onClick={() => setT({ a, op: 'run' })}>Ishga tushirish</Button></td>
              </tr>,
              open === a.key ? <tr key={`${a.key}-runs`}><td className={TD} colSpan={7}><Runs k={a.key} /></td></tr> : null,
            ])}
          </Table>
        )}
      </Async>
      <ConfirmDialog
        open={!!t}
        title={t?.op === 'run' ? `${t.a.name}: ishga tushiraymi?` : t?.a.enabled ? `${t.a.name}ni o'chiraymi?` : `${t?.a.name}ni yoqaymi?`}
        onClose={() => setT(null)}
        onConfirm={async () => {
          if (!t) return;
          const ok = await run(
            () => (t.op === 'run' ? call('POST', `/admin/agents/${t.a.key}/run`) : call('PATCH', `/admin/agents/${t.a.key}`, { enabled: !t.a.enabled })),
            S.done,
            q.reload,
          );
          if (ok) setT(null);
        }}
      />
    </>
  );
}

export function ApprovalsScreen() {
  const q = useAdminApi<{ items: ApprovalRow[] }>('/admin/approvals?status=pending');
  const call = useAdminCall();
  const run = useDo();
  const [t, setT] = useState<{ a: ApprovalRow; op: 'approve' | 'reject' } | null>(null);
  return (
    <>
      <PageTitle title={S.nav.approvals} />
      <Async q={q} isEmpty={(d) => d.items.length === 0} emptyText="Kutayotgan tasdiq yo'q">
        {(d) => (
          <Table head={['Agent', 'Amal', 'Nishon', 'Sabab', 'Sana', '']}>
            {d.items.map((a) => (
              <tr key={a.id}>
                <td className={TD}>{a.agentKey ?? '—'}</td>
                <td className={TD}><code>{a.action}</code></td>
                <td className={TD}>{a.targetType} {a.targetId.slice(0, 8)}</td>
                <td className={TD}>{a.reason ?? '—'}</td>
                <td className={TD}>{dt(a.createdAt)}</td>
                <td className={TD}>
                  <div className="flex gap-1">
                    <Button size="sm" onClick={() => setT({ a, op: 'approve' })}>Tasdiqlash</Button>
                    <Button size="sm" variant="danger" onClick={() => setT({ a, op: 'reject' })}>{S.reject}</Button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Async>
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
              if (r.status === 'failed') throw Object.assign(new Error(r.result ?? S.failed), {});
              return r;
            },
            (r) => (r as { result?: string }).result ?? S.done,
            q.reload,
          );
          if (ok) setT(null);
        }}
      />
    </>
  );
}

export function AuditScreen() {
  const [cursors, setCursors] = useState<(string | null)[]>([null]);
  return (
    <>
      <PageTitle title={S.nav.audit} />
      {cursors.map((c, i) => (
        <AuditPage key={c ?? 'first'} cursor={c} last={i === cursors.length - 1} onMore={(n) => setCursors((x) => [...x, n])} />
      ))}
    </>
  );
}

function AuditPage({ cursor, last, onMore }: { cursor: string | null; last: boolean; onMore: (c: string) => void }) {
  const q = useAdminApi<{ items: AuditRow[]; nextCursor: string | null }>(`/admin/audit?limit=50${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`);
  return (
    <Async q={q} isEmpty={(d) => d.items.length === 0 && !cursor}>
      {(d) => (
        <div className="flex flex-col gap-3 mb-3">
          <Table head={['Vaqt', 'Amal', 'Nishon', 'Kim', 'Tafsilot']}>
            {d.items.map((r) => (
              <tr key={r.id}>
                <td className={TD}>{dt(r.createdAt)}</td>
                <td className={TD}><code>{r.action}</code></td>
                <td className={TD}>{r.targetType ?? ''} {r.targetId?.slice(0, 8) ?? ''}</td>
                <td className={TD}>{r.actorId ? r.actorId.slice(0, 8) : String((r.data as { agent?: string }).agent ?? 'tizim')}</td>
                <td className={`${TD} max-w-[320px] truncate`}>{JSON.stringify(r.data)}</td>
              </tr>
            ))}
          </Table>
          {last && d.nextCursor && <Button size="md" variant="secondary" onClick={() => onMore(d.nextCursor!)}>{S.more}</Button>}
        </div>
      )}
    </Async>
  );
}
