'use client';

import { useState } from 'react';
import { ApiError } from '../../lib/api';
import { useT } from '../../lib/i18n';
import { useSession } from '../../lib/session';
import { AppHeader, BottomSheet, Button, Chip, ChipRow, EmptyState, Icon, TextArea, TextField, useToast } from '../ui';
import { cn } from '../ui/cn';

type Topic = 'all' | 'credits' | 'payments' | 'selling';
type SupportTopic = 'credits' | 'payments' | 'selling' | 'video' | 'other';

const FAQ: { n: 1 | 2 | 3 | 4; topic: Exclude<Topic, 'all'> }[] = [
  { n: 1, topic: 'credits' },
  { n: 2, topic: 'credits' },
  { n: 3, topic: 'payments' },
  { n: 4, topic: 'selling' },
];

/** /help — Yordam: search, topic chips, FAQ accordion, support request sheet. */
export function HelpScreen() {
  const t = useT();
  const toast = useToast();
  const { status, authedFetch, loginDev } = useSession();
  const [query, setQuery] = useState('');
  const [topic, setTopic] = useState<Topic>('all');
  const [open, setOpen] = useState<number | null>(null);
  const [sheet, setSheet] = useState(false);
  const [supportTopic, setSupportTopic] = useState<SupportTopic>('other');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const q = query.trim().toLowerCase();
  const rows = FAQ.map((f) => ({ ...f, q: t(`profile.help.q${f.n}`), a: t(`profile.help.a${f.n}`) })).filter(
    (f) => (topic === 'all' || f.topic === topic) && (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q)),
  );

  async function send() {
    setBusy(true);
    setErr(null);
    try {
      await authedFetch('/support', { method: 'POST', body: { topic: supportTopic, message: message.trim() } });
      toast.success(t('profile.help.sent'));
      setSheet(false);
      setMessage('');
    } catch (e) {
      setErr(e instanceof ApiError && e.code === 'SUPPORT_LIMIT' ? t('profile.help.limit') : t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  const topics: { id: SupportTopic; label: string }[] = [
    { id: 'credits', label: t('profile.help.topic.credits') },
    { id: 'payments', label: t('profile.help.topic.payments') },
    { id: 'selling', label: t('profile.help.topic.selling') },
    { id: 'video', label: t('profile.help.topic.video') },
    { id: 'other', label: t('profile.help.topic.other') },
  ];

  return (
    <>
      <AppHeader variant="page" title={t('profile.help.title')} backHref="/profile" />
      <div className="px-margin pt-2 pb-8 flex flex-col gap-5">
        <TextField icon="search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('profile.help.search')} aria-label={t('profile.help.search')} />

        <ChipRow>
          <Chip selected={topic === 'all'} onClick={() => setTopic('all')}>
            {t('common.everything')}
          </Chip>
          {(['credits', 'payments', 'selling'] as const).map((id) => (
            <Chip key={id} selected={topic === id} onClick={() => setTopic(id)}>
              {t(`profile.help.topic.${id}`)}
            </Chip>
          ))}
        </ChipRow>

        <section className="flex flex-col gap-3">
          <h2 className="font-section-heading text-section-heading text-on-surface">{t('profile.help.faq')}</h2>
          {rows.length === 0 ? (
            <EmptyState icon="search_off" title={t('profile.help.none')} className="py-6" />
          ) : (
            <div className="bg-surface-container-lowest rounded-xl shadow-[0_1px_2px_rgba(31,27,22,0.06)] divide-y divide-line">
              {rows.map((f) => {
                const isOpen = open === f.n;
                return (
                  <div key={f.n}>
                    <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : f.n)} className="w-full flex items-center justify-between gap-3 px-4 min-h-14 text-left">
                      <span className="font-body-medium text-body-medium text-on-surface">{f.q}</span>
                      <Icon name="expand_more" className={cn('text-on-surface-variant transition-transform shrink-0', isOpen && 'rotate-180')} />
                    </button>
                    {isOpen ? <p className="px-4 pb-4 font-body-default text-body-default text-on-surface-variant">{f.a}</p> : null}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <div className="bg-primary-fixed/40 rounded-xl p-5 flex flex-col items-center text-center gap-2">
          <Icon name="support_agent" fill className="text-[32px] text-on-primary-fixed-variant" />
          <h3 className="font-title-md text-title-md text-on-surface">{t('profile.help.notFound')}</h3>
          <p className="font-small text-small text-on-surface-variant">{t('profile.help.notFoundSub')}</p>
        </div>

        <Button block size="lg" icon="chat" onClick={() => setSheet(true)}>
          {t('profile.help.contact')}
        </Button>
      </div>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title={t('profile.help.formTitle')}>
        {status !== 'authed' ? (
          <div className="flex flex-col gap-3 pb-2">
            <p className="font-body-default text-body-default text-on-surface-variant">{t('common.signInNeeded')}</p>
            <Button block icon="login" onClick={() => void loginDev().catch(() => {})}>
              {t('common.signIn')}
            </Button>
          </div>
        ) : (
          <div className="flex flex-col gap-3 pb-2">
            <div>
              <p className="font-small-bold text-small-bold text-on-surface mb-2">{t('profile.help.topic')}</p>
              <div className="flex flex-wrap gap-2">
                {topics.map((x) => (
                  <Chip key={x.id} selected={supportTopic === x.id} onClick={() => setSupportTopic(x.id)}>
                    {x.label}
                  </Chip>
                ))}
              </div>
            </div>
            <TextArea label={t('profile.help.message')} rows={4} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t('profile.help.placeholder')} />
            {err ? (
              <p role="alert" className="font-small text-small text-error">
                {err}
              </p>
            ) : null}
            <Button block loading={busy} disabled={message.trim().length < 5} onClick={() => void send()}>
              {t('profile.help.send')}
            </Button>
          </div>
        )}
      </BottomSheet>
    </>
  );
}
