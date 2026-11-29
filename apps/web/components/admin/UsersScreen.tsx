'use client';

import { useState, type FormEvent } from 'react';
import { Button, Select, TextField } from '../ui';
import { useAdminApi, useAdminCall, type AdminUserDetail, type AdminUserRow } from '../../lib/adminApi';
import { S } from './strings';
import { Async, ConfirmDialog, PageTitle, Pill, TD, Table, dt, nf, statusTone } from './ui';
import { useDo } from './useDo';

export interface CreditInput { amount: string; reason: string }
/** Returns field errors; empty object = valid. */
export function validateCredit({ amount, reason }: CreditInput): { amount?: string; reason?: string } {
  const e: { amount?: string; reason?: string } = {};
  const n = Number(amount);
  if (!amount.trim() || !Number.isInteger(n) || n === 0) e.amount = "Nolga teng bo'lmagan butun son (±)";
  if (reason.trim().length < 3) e.reason = S.reasonRequired;
  return e;
}

export function CreditForm({ userId, onDone }: { userId: string; onDone: () => unknown }) {
  const call = useAdminCall();
  const run = useDo();
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [pot, setPot] = useState<'bonus' | 'cash'>('bonus');
  const [errors, setErrors] = useState<{ amount?: string; reason?: string }>({});
  const [confirm, setConfirm] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const v = validateCredit({ amount, reason });
    setErrors(v);
    if (!v.amount && !v.reason) setConfirm(true);
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-2" aria-label="Kredit">
      <h3 className="font-small-bold text-small-bold">Kredit o‘zgartirish</h3>
      <TextField label="Miqdor (±)" inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} error={errors.amount} />
      <TextField label={S.reason} value={reason} onChange={(e) => setReason(e.target.value)} error={errors.reason} />
      <Select label="Hamyon" value={pot} onChange={(e) => setPot(e.target.value as 'bonus' | 'cash')} options={[{ value: 'bonus', label: 'Bonus' }, { value: 'cash', label: 'Naqd (qaytarish)' }]} />
      <Button type="submit" size="md">Qo‘llash</Button>
      <ConfirmDialog
        open={confirm}
        title="Kreditni o‘zgartirasizmi?"
        description={`${amount} kredit · ${pot === 'bonus' ? 'bonus' : 'naqd'}`}
        onClose={() => setConfirm(false)}
        onConfirm={async () => {
          const ok = await run(() => call('POST', `/admin/users/${userId}/credits`, { amount: Number(amount), reason: reason.trim(), pot }), S.done, onDone);
          if (ok) { setConfirm(false); setAmount(''); setReason(''); }
        }}
      />
    </form>
  );
}

function UserDrawer({ id, onClose, onChanged }: { id: string; onClose: () => void; onChanged: () => unknown }) {
  const q = useAdminApi<AdminUserDetail>(`/admin/users/${id}`);
  const call = useAdminCall();
  const run = useDo();
  const [block, setBlock] = useState(false);
  const after = async () => { await q.reload(); await onChanged(); };
  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-black/30" onClick={onClose}>
      <aside role="dialog" aria-label="Foydalanuvchi" onClick={(e) => e.stopPropagation()} className="w-full max-w-md h-full overflow-y-auto bg-paper p-5 flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h2 className="font-section-heading text-section-heading">Foydalanuvchi</h2>
          <Button size="sm" variant="ghost" onClick={onClose}>Yopish</Button>
        </div>
        <Async q={q}>
          {(u) => (
            <>
              <div className="text-small flex flex-col gap-1">
                <b>{u.displayName ?? '—'}</b>
                <span className="text-muted">{u.id}</span>
                <span>Rol: {u.role} · Kod: {u.referralCode} · {u.providers.join(', ')}</span>
                <span>Balans: naqd {nf(u.balance.cash)} · bonus {nf(u.balance.bonus)}</span>
                {u.blocked && <Pill tone="warn">Bloklangan</Pill>}
              </div>
              <Button size="md" variant={u.blocked ? 'secondary' : 'danger'} onClick={() => setBlock(true)}>{u.blocked ? 'Blokdan chiqarish' : 'Bloklash'}</Button>
              <ConfirmDialog
                open={block}
                danger={!u.blocked}
                withReason
                title={u.blocked ? 'Blokdan chiqarasizmi?' : 'Foydalanuvchini bloklaysizmi?'}
                onClose={() => setBlock(false)}
                onConfirm={async (reason) => {
                  if (await run(() => call('POST', `/admin/users/${u.id}/${u.blocked ? 'unblock' : 'block'}`, { reason }), S.done, after)) setBlock(false);
                }}
              />
              <CreditForm userId={u.id} onDone={after} />
              <section>
                <h3 className="font-small-bold text-small-bold mb-1">To‘lovlar</h3>
                {u.payments.length === 0 ? <p className="text-small text-muted">{S.empty}</p> : u.payments.map((p) => (
                  <p key={p.id} className="text-small">{dt(p.createdAt)} · {nf(p.amount)} {p.currency} · {p.status}</p>
                ))}
              </section>
              <section>
                <h3 className="font-small-bold text-small-bold mb-1">Videolar</h3>
                {u.videos.length === 0 ? <p className="text-small text-muted">{S.empty}</p> : u.videos.map((v) => (
                  <p key={v.id} className="text-small">{dt(v.createdAt)} · {v.title ?? '—'} · {v.status}</p>
                ))}
              </section>
            </>
          )}
        </Async>
      </aside>
    </div>
  );
}

export function UsersScreen() {
  const [term, setTerm] = useState('');
  const [applied, setApplied] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const q = useAdminApi<{ items: AdminUserRow[] }>(`/admin/users?limit=100${applied ? `&q=${encodeURIComponent(applied)}` : ''}`);
  return (
    <>
      <PageTitle title={S.nav.users} />
      <form className="flex gap-2 mb-3 max-w-md" onSubmit={(e) => { e.preventDefault(); setApplied(term.trim()); }}>
        <TextField className="flex-1" aria-label="Qidirish" placeholder="Ism, ID yoki referal kod" value={term} onChange={(e) => setTerm(e.target.value)} />
        <Button type="submit" size="md">Qidirish</Button>
      </form>
      <Async q={q} isEmpty={(d) => d.items.length === 0}>
        {(d) => (
          <Table head={['Ism', 'Rol', 'Holat', "Qo'shilgan"]}>
            {d.items.map((u) => (
              <tr key={u.id} className="hover:bg-surface-container-low cursor-pointer" onClick={() => setOpenId(u.id)}>
                <td className={TD}>{u.displayName ?? u.id.slice(0, 8)}</td>
                <td className={TD}>{u.role}</td>
                <td className={TD}>{u.blocked ? <Pill tone="warn">Bloklangan</Pill> : <Pill tone={statusTone('active')}>Faol</Pill>}</td>
                <td className={TD}>{dt(u.createdAt)}</td>
              </tr>
            ))}
          </Table>
        )}
      </Async>
      {openId && <UserDrawer id={openId} onClose={() => setOpenId(null)} onChanged={q.reload} />}
    </>
  );
}
