'use client';

import { useState } from 'react';
import { Button, Chip } from '../ui';
import { useAdminApi, useAdminCall, type PaymentRow, type PayoutRow } from '../../lib/adminApi';
import { S } from './strings';
import { Async, ConfirmDialog, PageTitle, Pill, TD, Table, dt, nf, statusTone } from './ui';
import { useDo } from './useDo';

export function PaymentsScreen() {
  const q = useAdminApi<{ items: PaymentRow[] }>('/admin/payments?limit=100');
  return (
    <>
      <PageTitle title={S.nav.payments} />
      <Async q={q} isEmpty={(d) => d.items.length === 0}>
        {(d) => (
          <Table head={['Sana', 'Provayder', 'Summa', 'Kredit', 'Holat', 'Foydalanuvchi']}>
            {d.items.map((p) => (
              <tr key={p.id}>
                <td className={TD}>{dt(p.createdAt)}</td>
                <td className={TD}>{p.provider}</td>
                <td className={TD}>{nf(p.amount)} {p.currency}</td>
                <td className={TD}>{nf(p.credits)}{p.bonusCredits ? ` +${nf(p.bonusCredits)}` : ''}</td>
                <td className={TD}><Pill tone={statusTone(p.status)}>{p.status}</Pill></td>
                <td className={TD}>{p.userId.slice(0, 8)}</td>
              </tr>
            ))}
          </Table>
        )}
      </Async>
    </>
  );
}

const STATUSES = ['requested', 'approved', 'rejected', 'paid'] as const;

export function PayoutsScreen() {
  const [status, setStatus] = useState<string>('requested');
  const q = useAdminApi<{ items: PayoutRow[] }>(`/admin/payouts?limit=100&status=${status}`);
  const call = useAdminCall();
  const run = useDo();
  const [target, setTarget] = useState<{ p: PayoutRow; op: 'approve' | 'reject' } | null>(null);
  return (
    <>
      <PageTitle title={S.nav.payouts} actions={<div className="flex gap-2">{STATUSES.map((s) => <Chip key={s} selected={status === s} onClick={() => setStatus(s)}>{s}</Chip>)}</div>} />
      <Async q={q} isEmpty={(d) => d.items.length === 0}>
        {(d) => (
          <Table head={['Sana', 'Ijodkor', 'Miqdor', 'Usul', 'Rekvizit', 'Holat', '']}>
            {d.items.map((p) => (
              <tr key={p.id}>
                <td className={TD}>{dt(p.createdAt)}</td>
                <td className={TD}>{p.creatorId.slice(0, 8)}</td>
                <td className={TD}>{nf(p.amount)}</td>
                <td className={TD}>{p.method}</td>
                <td className={TD}>{p.details ?? '—'}</td>
                <td className={TD}><Pill tone={statusTone(p.status)}>{p.status}</Pill></td>
                <td className={TD}>
                  {p.status === 'requested' && (
                    <div className="flex gap-1">
                      <Button size="sm" onClick={() => setTarget({ p, op: 'approve' })}>Tasdiqlash</Button>
                      <Button size="sm" variant="danger" onClick={() => setTarget({ p, op: 'reject' })}>{S.reject}</Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Async>
      <ConfirmDialog
        open={!!target}
        danger={target?.op === 'reject'}
        withReason={target?.op === 'reject'}
        title={target?.op === 'approve' ? "To'lovni tasdiqlaysizmi?" : 'Yechishni rad etasizmi?'}
        description={target ? `${nf(target.p.amount)} kredit · ${target.p.method}` : undefined}
        onClose={() => setTarget(null)}
        onConfirm={async (reason) => {
          if (!target) return;
          const ok = await run(() => call('POST', `/admin/payouts/${target.p.id}/${target.op}`, target.op === 'reject' ? { reason } : {}), S.done, q.reload);
          if (ok) setTarget(null);
        }}
      />
    </>
  );
}
