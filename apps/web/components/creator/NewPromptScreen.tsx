'use client';

import { useRef, useState } from 'react';
import { API_URL, ApiError, fileUrl } from '../../lib/api';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';
import { useApi } from '../../lib/useApi';
import { AppHeader, BottomSheet, Button, ButtonLink, Chip, EmptyState, Icon, SkeletonList, TextArea, TextField } from '../ui';
import { cn } from '../ui/cn';
import { CreatorGate } from './CreatorGate';
import type { CreatorConfig, PromptKind, PromptType } from './types';

type Proof = { kind: 'project'; projectId: string; coverUrl: string | null; title: string } | { kind: 'url'; url: string };
interface DoneVideo {
  id: string;
  title: string;
  status: string;
  coverUrl: string | null;
}
type Result = { status: 'published' | 'review' | 'needs_fix' | 'rejected'; reasons: string[] };

const TYPES: PromptType[] = ['video', 'image', 'text', 'business', 'music', 'code'];
const KINDS: PromptKind[] = ['free', 'open_paid', 'closed_recipe'];
const shadow = 'shadow-[0_1px_2px_rgba(31,27,22,0.06)]';

function Form({ config }: { config: CreatorConfig }) {
  const t = useT();
  const locale = useLocale();
  const { authedFetch, getToken } = useSession();
  const L = config.limits;
  const [title, setTitle] = useState('');
  const [type, setType] = useState<PromptType>('video');
  const [models, setModels] = useState<string[]>([]);
  const [kind, setKind] = useState<PromptKind>('free');
  const [body, setBody] = useState('');
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [price, setPrice] = useState(50);
  const [fee, setFee] = useState(5);
  const [pickOpen, setPickOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const videos = useApi<{ items: DoneVideo[] }>(pickOpen ? '/studio/projects?status=done&limit=50' : null, { auth: true });

  const typeModels = config.models.filter((m) => m.types.includes(type));
  const closedOk = models.some((m) => config.models.find((x) => x.id === m)?.internal);
  const hasInternalModel = closedOk;
  const hasPromtisProof = proofs.some((p) => p.kind === 'project');
  const valid =
    title.trim().length >= L.TITLE_MIN &&
    body.trim().length >= L.BODY_MIN &&
    models.length >= 1 &&
    proofs.length >= L.MIN_PROOFS &&
    (!hasInternalModel || hasPromtisProof) &&
    (kind !== 'closed_recipe' || closedOk) &&
    (kind !== 'open_paid' || (price >= L.PRICE_MIN && price <= L.PRICE_MAX));

  function pickType(next: PromptType) {
    setType(next);
    setModels((cur) => cur.filter((m) => config.models.find((x) => x.id === m)?.types.includes(next)));
  }
  function toggleModel(id: string) {
    setModels((cur) => (cur.includes(id) ? cur.filter((m) => m !== id) : cur.length >= 5 ? cur : [...cur, id]));
  }

  async function upload(f: File) {
    setError(null);
    const form = new FormData();
    form.append('file', f);
    const token = getToken();
    try {
      const res = await fetch(`${API_URL}/uploads`, { method: 'POST', body: form, headers: token ? { Authorization: `Bearer ${token}` } : {} });
      if (!res.ok) throw new ApiError(res.status, null, 'upload failed');
      const saved = (await res.json()) as { url: string };
      setProofs((cur) => (cur.length >= L.MAX_PROOFS ? cur : [...cur, { kind: 'url', url: saved.url }]));
    } catch {
      setError(t('creator.new.uploadFail'));
    }
  }

  async function submit() {
    setBusy(true);
    setError(null);
    try {
      const r = await authedFetch<{ id: string } & Result>('/creator/prompts', {
        method: 'POST',
        body: {
          title: title.trim(),
          kind,
          type,
          models,
          language: locale,
          body: body.trim(),
          proofs: proofs.map((p) => (p.kind === 'project' ? { projectId: p.projectId } : { url: p.url })),
          priceCredits: kind === 'open_paid' ? price : 0,
          authorFeeCredits: kind === 'closed_recipe' ? fee : 0,
        },
      });
      setResult({ status: r.status, reasons: r.reasons ?? [] });
    } catch (e) {
      setError(e instanceof ApiError && e.status === 400 ? t('creator.new.invalid') : t('common.error'));
    } finally {
      setBusy(false);
    }
  }

  if (result)
    return (
      <EmptyState
        icon={result.status === 'published' ? 'check_circle' : result.status === 'review' ? 'hourglass_top' : 'error'}
        tint={result.status === 'published' || result.status === 'review' ? 'mint' : 'coral'}
        title={t(`creator.new.result.${result.status}`)}
        description={result.reasons.length ? result.reasons.join(', ') : undefined}
        action={
          <ButtonLink href={href(locale, '/creator')} icon="arrow_forward">
            {t('creator.new.toPanel')}
          </ButtonLink>
        }
      />
    );

  const kindLabel = (k: PromptKind) => t(`creator.new.kind.${k}`);
  const kindSub = (k: PromptKind) => t(`creator.new.kind.${k}Sub` as 'creator.new.kind.freeSub');

  return (
    <div className="px-margin pt-2 pb-32 flex flex-col gap-6">
      <TextField label={t('creator.new.name')} value={title} maxLength={L.TITLE_MAX} showCount onChange={(e) => setTitle(e.target.value)} placeholder={t('creator.new.namePh')} />

      <section className="flex flex-col gap-2">
        <span className="font-small-bold text-small-bold text-on-surface">{t('creator.new.type')}</span>
        <div className="flex flex-wrap gap-2">
          {TYPES.map((x) => (
            <Chip key={x} selected={type === x} onClick={() => pickType(x)}>
              {t(`creator.new.type.${x}`)}
            </Chip>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-2">
        <span className="font-small-bold text-small-bold text-on-surface">{t('creator.new.model')}</span>
        <div className="flex flex-wrap gap-2">
          {typeModels.map((m) => (
            <Chip key={m.id} selected={models.includes(m.id)} onClick={() => toggleModel(m.id)}>
              {m.id}
            </Chip>
          ))}
        </div>
        <span className="font-caption text-caption text-on-surface-variant">{t('creator.new.modelHint')}</span>
      </section>

      <section className="flex flex-col gap-2" role="radiogroup" aria-label={t('creator.new.kind')}>
        <span className="font-small-bold text-small-bold text-on-surface">{t('creator.new.kind')}</span>
        {KINDS.map((k) => {
          const disabled = k === 'closed_recipe' && !closedOk;
          return (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={kind === k}
              disabled={disabled}
              onClick={() => setKind(k)}
              className={cn('text-left rounded-2xl p-4 flex items-start gap-3 border disabled:opacity-50', kind === k ? 'bg-primary-fixed/50 border-primary-container' : `bg-surface-container-lowest border-line ${shadow}`)}
            >
              <Icon name={kind === k ? 'radio_button_checked' : 'radio_button_unchecked'} className="text-primary mt-0.5" />
              <span>
                <span className="block font-body-medium text-body-medium text-on-surface">{kindLabel(k)}</span>
                <span className="block font-small text-small text-on-surface-variant">{kindSub(k)}</span>
              </span>
            </button>
          );
        })}
      </section>

      <TextArea
        label={t('creator.new.body')}
        rows={6}
        maxLength={L.BODY_MAX}
        showCount
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={t('creator.new.bodyPh')}
        hint={t('creator.new.bodyHint')}
        textareaClassName="font-code-preview text-code-preview"
      />

      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="font-small-bold text-small-bold text-on-surface">{t('creator.new.proofs')}</span>
          <span className="font-code-label text-code-label text-on-surface-variant">{t('creator.new.proofsCount', { n: proofs.length, max: L.MAX_PROOFS })}</span>
        </div>
        <p className="font-caption text-caption text-on-surface-variant">{t('creator.new.proofsHint', { min: L.MIN_PROOFS })}</p>
        <div className="grid grid-cols-3 gap-2">
          {proofs.map((p, i) => {
            const src = p.kind === 'project' ? fileUrl(p.coverUrl) : fileUrl(p.url);
            return (
              <div key={i} className="relative aspect-square rounded-xl overflow-hidden bg-surface-container">
                {src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={src} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <Icon name="movie" />
                  </span>
                )}
                {p.kind === 'project' ? <span className="absolute bottom-1 left-1 bg-primary-container text-on-primary-container rounded px-1 text-[10px] font-small-bold">{t('common.brand')}</span> : null}
                <button
                  type="button"
                  aria-label={t('creator.new.removeProof')}
                  onClick={() => setProofs((cur) => cur.filter((_, j) => j !== i))}
                  className="absolute top-0 right-0 w-10 h-10 flex items-center justify-center text-white"
                >
                  <span className="w-6 h-6 rounded-full bg-black/55 flex items-center justify-center">
                    <Icon name="close" className="text-[16px]" />
                  </span>
                </button>
              </div>
            );
          })}
          {proofs.length < L.MAX_PROOFS ? (
            <>
              <button type="button" onClick={() => fileRef.current?.click()} className="aspect-square rounded-xl border-2 border-dashed border-line flex flex-col items-center justify-center gap-1 text-on-surface-variant">
                <Icon name="add_photo_alternate" />
                <span className="font-caption text-caption">{t('creator.new.addImage')}</span>
              </button>
              <button type="button" onClick={() => setPickOpen(true)} className="aspect-square rounded-xl border-2 border-dashed border-primary-container flex flex-col items-center justify-center gap-1 text-on-surface">
                <Icon name="movie" />
                <span className="font-caption text-caption">{t('creator.new.addVideo')}</span>
              </button>
            </>
          ) : null}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          hidden
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) void upload(f);
          }}
        />
      </section>

      {kind === 'open_paid' ? (
        <TextField
          label={t('creator.new.price')}
          hint={t('creator.new.priceHint', { min: L.PRICE_MIN, max: L.PRICE_MAX })}
          type="number"
          inputMode="numeric"
          min={L.PRICE_MIN}
          max={L.PRICE_MAX}
          value={price}
          onChange={(e) => setPrice(Math.round(Number(e.target.value) || 0))}
          icon="payments"
        />
      ) : null}
      {kind === 'closed_recipe' ? (
        <section className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-small-bold text-small-bold text-on-surface">{t('creator.new.price')}</span>
            <span className="font-small text-small text-on-surface-variant">
              <span className="font-title-md text-title-md text-on-surface">● {fee}</span> {t('creator.new.fee').toLowerCase()}
            </span>
          </div>
          <input type="range" min={L.FEE_MIN} max={L.FEE_MAX} value={fee} onChange={(e) => setFee(Number(e.target.value))} aria-label={t('creator.new.price')} className="w-full accent-[#FFD50A] h-10" />
        </section>
      ) : null}

      <div className="flex items-start gap-2 bg-surface-container-low rounded-xl p-3 text-on-surface-variant">
        <Icon name="info" className="shrink-0" />
        <p className="font-small text-small">{t('creator.new.moderation')}</p>
      </div>
      {error ? (
        <p role="alert" className="font-small text-small text-error">
          {error}
        </p>
      ) : null}

      <div className="fixed bottom-0 inset-x-0 z-30 mx-auto w-full max-w-[480px] bg-surface/90 backdrop-blur-xl px-margin pt-3 pb-safe shadow-[0_-1px_8px_rgba(31,27,22,0.05)]">
        <Button block size="lg" icon="verified" loading={busy} disabled={!valid} onClick={() => void submit()}>
          {t('creator.new.submit')}
        </Button>
      </div>

      <BottomSheet open={pickOpen} onClose={() => setPickOpen(false)} title={t('creator.new.pickVideo')}>
        {videos.loading ? (
          <SkeletonList rows={2} />
        ) : !videos.data || videos.data.items.length === 0 ? (
          <EmptyState icon="movie" title={t('creator.new.noVideos')} className="py-4" />
        ) : (
          <div className="grid grid-cols-3 gap-2 pb-2">
            {videos.data.items.map((v) => {
              const used = proofs.some((p) => p.kind === 'project' && p.projectId === v.id);
              const src = fileUrl(v.coverUrl);
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={used}
                  onClick={() => {
                    setProofs((cur) => (cur.length >= L.MAX_PROOFS ? cur : [...cur, { kind: 'project', projectId: v.id, coverUrl: v.coverUrl, title: v.title }]));
                    setPickOpen(false);
                  }}
                  className="aspect-[9/16] rounded-xl overflow-hidden bg-surface-container relative disabled:opacity-40"
                  aria-label={v.title}
                >
                  {src ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <Icon name="movie" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </BottomSheet>
    </div>
  );
}

function WithConfig() {
  const t = useT();
  const cfg = useApi<CreatorConfig>('/creator/config', { auth: false });
  if (cfg.loading) return <SkeletonList className="px-margin pt-4" rows={4} />;
  if (!cfg.data)
    return <EmptyState icon="cloud_off" title={t('common.error')} action={<Button onClick={() => void cfg.reload()}>{t('common.retry')}</Button>} />;
  return <Form config={cfg.data} />;
}

/** /creator/prompts/new — Prompt joylash: details, models, how to sell, text, proofs, price, submit. */
export function NewPromptScreen() {
  const t = useT();
  return (
    <>
      <AppHeader variant="page" title={t('creator.newPrompt.title')} backHref="/creator" />
      <CreatorGate>{() => <WithConfig />}</CreatorGate>
    </>
  );
}
