'use client';

import { useState } from 'react';
import { Button, Chip, TextField, Toggle } from '../ui';
import { useAdminApi, useAdminCall, type CatalogItem, type CatalogKind, type Moderation } from '../../lib/adminApi';
import { S } from './strings';
import { Async, ConfirmDialog, PageTitle, TD, Table, dt, nf } from './ui';
import { useDo } from './useDo';

type ModType = 'prompt' | 'comment' | 'report';
type ModOp = 'approve' | 'reject' | 'hide';

export function ModerationScreen() {
  const q = useAdminApi<Moderation>('/admin/moderation');
  const call = useAdminCall();
  const run = useDo();
  const [tab, setTab] = useState<ModType>('prompt');
  const [t, setT] = useState<{ type: ModType; id: string; op: ModOp } | null>(null);
  const tabs: { id: ModType; label: string; n: number | undefined }[] = [
    { id: 'prompt', label: 'Promptlar', n: q.data?.counts.prompts },
    { id: 'comment', label: 'Izohlar', n: q.data?.counts.comments },
    { id: 'report', label: 'Shikoyatlar', n: q.data?.counts.reports },
  ];
  const btns = (type: ModType, id: string) => (
    <div className="flex gap-1">
      <Button size="sm" onClick={() => setT({ type, id, op: 'approve' })}>{type === 'report' ? 'Hal qilish' : 'Tasdiqlash'}</Button>
      <Button size="sm" variant="danger" onClick={() => setT({ type, id, op: type === 'comment' ? 'hide' : 'reject' })}>{type === 'comment' ? 'Yashirish' : S.reject}</Button>
    </div>
  );
  return (
    <>
      <PageTitle title={S.nav.moderation} actions={<div className="flex gap-2">{tabs.map((x) => <Chip key={x.id} selected={tab === x.id} onClick={() => setTab(x.id)}>{x.label}{x.n !== undefined ? ` (${x.n})` : ''}</Chip>)}</div>} />
      <Async q={q} isEmpty={(d) => d.counts[`${tab}s` as 'prompts'] === 0}>
        {(d) =>
          tab === 'prompt' ? (
            <Table head={['Sarlavha', 'AI ball', 'Sabab', 'Sana', '']}>
              {d.prompts.map((p) => <tr key={p.id}><td className={TD}>{p.title}</td><td className={TD}>{p.aiScore ?? '—'}</td><td className={TD}>{p.statusReason ?? '—'}</td><td className={TD}>{dt(p.createdAt)}</td><td className={TD}>{btns('prompt', p.id)}</td></tr>)}
            </Table>
          ) : tab === 'comment' ? (
            <Table head={['Matn', 'Ball', 'Sana', '']}>
              {d.comments.map((c) => <tr key={c.id}><td className={TD}>{c.text}</td><td className={TD}>{c.modScore ?? '—'}</td><td className={TD}>{dt(c.createdAt)}</td><td className={TD}>{btns('comment', c.id)}</td></tr>)}
            </Table>
          ) : (
            <Table head={['Nishon', 'Sabab', 'Tafsilot', 'Sana', '']}>
              {d.reports.map((r) => <tr key={r.id}><td className={TD}>{r.targetType} {r.targetId.slice(0, 8)}</td><td className={TD}>{r.reason}</td><td className={TD}>{r.details ?? '—'}</td><td className={TD}>{dt(r.createdAt)}</td><td className={TD}>{btns('report', r.id)}</td></tr>)}
            </Table>
          )
        }
      </Async>
      <ConfirmDialog
        open={!!t}
        danger={t?.op !== 'approve'}
        title={t?.op === 'approve' ? 'Tasdiqlaysizmi?' : t?.op === 'hide' ? 'Yashirasizmi?' : 'Rad etasizmi?'}
        onClose={() => setT(null)}
        onConfirm={async () => {
          if (!t) return;
          if (await run(() => call('POST', `/admin/moderation/${t.type}/${t.id}/${t.op}`, {}), S.done, q.reload)) setT(null);
        }}
      />
    </>
  );
}

const KINDS: { id: CatalogKind; label: string; name: string; price?: string; active?: string }[] = [
  { id: 'prompts', label: 'Promptlar', name: 'title', price: 'priceCredits' },
  { id: 'templates', label: 'Shablonlar', name: 'name', price: 'pricePer30s', active: 'active' },
  { id: 'voices', label: 'Ovozlar', name: 'name', active: 'active' },
  { id: 'packages', label: 'Paketlar', name: 'name', price: 'priceUzs', active: 'active' },
];

function PriceEdit({ value, onSave }: { value: number; onSave: (n: number) => Promise<void> }) {
  const [v, setV] = useState(String(value));
  const n = Number(v);
  const bad = !Number.isInteger(n) || n < 0;
  return (
    <div className="flex items-center gap-1">
      <TextField className="w-28" aria-label="Narx" inputMode="numeric" value={v} error={bad ? '!' : undefined} onChange={(e) => setV(e.target.value)} />
      <Button size="sm" variant="secondary" disabled={bad || n === value} onClick={() => void onSave(n)}>Saqlash</Button>
    </div>
  );
}

export function CatalogScreen() {
  const [kind, setKind] = useState<CatalogKind>('prompts');
  const cfg = KINDS.find((k) => k.id === kind)!;
  const q = useAdminApi<{ items: CatalogItem[] }>(`/admin/catalog/${kind}?limit=100`);
  const call = useAdminCall();
  const run = useDo();
  const [pending, setPending] = useState<{ id: string; patch: Record<string, unknown>; text: string } | null>(null);
  return (
    <>
      <PageTitle title={S.nav.catalog} actions={<div className="flex gap-2">{KINDS.map((k) => <Chip key={k.id} selected={kind === k.id} onClick={() => setKind(k.id)}>{k.label}</Chip>)}</div>} />
      <Async q={q} isEmpty={(d) => d.items.length === 0}>
        {(d) => (
          <Table head={['Nomi', 'Narx', 'Faol / Tanlangan', '']}>
            {d.items.map((it) => (
              <tr key={it.id}>
                <td className={TD}>{String(it[cfg.name] ?? it.id)}</td>
                <td className={TD}>
                  {cfg.price ? <PriceEdit key={`${it.id}-${String(it[cfg.price])}`} value={Number(it[cfg.price])} onSave={async (n) => setPending({ id: it.id, patch: { [cfg.price!]: n }, text: `Narx: ${nf(n)}` })} /> : '—'}
                </td>
                <td className={TD}>
                  {cfg.active ? (
                    <Toggle label="Faol" checked={Boolean(it.active)} onChange={(v) => setPending({ id: it.id, patch: { active: v }, text: v ? 'Yoqish' : "O'chirish" })} />
                  ) : kind === 'prompts' ? (
                    <Toggle label="Tanlangan" checked={Boolean(it.featured)} onChange={(v) => setPending({ id: it.id, patch: { featured: v }, text: v ? 'Tanlanganlarga' : 'Tanlanganlardan olish' })} />
                  ) : null}
                </td>
                <td className={TD}>{kind === 'prompts' ? String(it.status) : ''}</td>
              </tr>
            ))}
          </Table>
        )}
      </Async>
      <ConfirmDialog
        open={!!pending}
        title="O‘zgarishni saqlaysizmi?"
        description={pending?.text}
        onClose={() => setPending(null)}
        onConfirm={async () => {
          if (!pending) return;
          if (await run(() => call('PATCH', `/admin/catalog/${kind}/${pending.id}`, pending.patch), S.done, q.reload)) setPending(null);
        }}
      />
    </>
  );
}
