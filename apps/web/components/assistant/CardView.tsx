'use client';

import type { ReactNode } from 'react';
import { useT } from '../../lib/i18n';
import type { Card } from './assistant';

type Rec = Record<string, unknown>;
const arr = (v: unknown): Rec[] => (Array.isArray(v) ? (v as Rec[]) : []);
const strs = (v: unknown): string[] => (Array.isArray(v) ? (v as unknown[]).map(String) : []);
const s = (v: unknown): string => (typeof v === 'string' ? v : v == null ? '' : String(v));

function Label({ children }: { children: ReactNode }) {
  return <p className="font-small-bold text-small text-secondary uppercase tracking-wide mt-3 first:mt-0">{children}</p>;
}
function Text({ children }: { children: ReactNode }) {
  return <p className="font-body-medium text-body-medium text-on-secondary-fixed whitespace-pre-line">{children}</p>;
}
function Tags({ items }: { items: string[] }) {
  return <p className="font-body-medium text-small text-primary-container break-words">{items.join(' ')}</p>;
}
function Row({ head, children }: { head: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-xl bg-surface-container-low px-3 py-2.5 flex flex-col gap-0.5">
      <span className="font-small-bold text-small text-secondary">{head}</span>
      {children}
    </div>
  );
}

/** Structured body of one assistant card (§5.5). Unknown/odd cards fall back to plain text. */
export function CardView({ card, fallback }: { card: Card | null; fallback: string }) {
  const t = useT();
  if (!card) return <Text>{fallback}</Text>;
  const c = card as Rec;
  switch (card.type) {
    case 'plan30':
      return (
        <div className="flex flex-col gap-2">
          <Text>{s(c.summary)}</Text>
          {arr(c.items).map((i, n) => (
            <Row key={n} head={`${t('assistant.card.day', { n: s(i.day) })} · ${s(i.time)} · ${t(`assistant.format.${s(i.format)}` as never)}`}>
              <Text>{s(i.topic)}</Text>
              <span className="font-small text-small text-secondary">{s(i.hook)}</span>
            </Row>
          ))}
        </div>
      );
    case 'hooks10':
      return (
        <ol className="flex flex-col gap-2">
          {arr(c.hooks).map((h, n) => (
            <li key={n}>
              <Row head={`${n + 1}. ${s(h.formula)}`}>
                <Text>{s(h.text)}</Text>
                <span className="font-small text-small text-secondary">
                  {t('assistant.card.onScreen')}: {s(h.on_screen)}
                </span>
              </Row>
            </li>
          ))}
        </ol>
      );
    case 'reels_script':
      return (
        <div className="flex flex-col gap-2">
          <Label>{t('assistant.card.hooks')}</Label>
          {strs(c.hooks).map((h, n) => (
            <Text key={n}>{`${n + 1}) ${h}`}</Text>
          ))}
          {arr(c.scenes).map((sc, n) => (
            <Row key={n} head={`${t('assistant.card.scene', { n: n + 1 })} · ${s(sc.duration_s)}s`}>
              <Text>{s(sc.voiceover)}</Text>
              <span className="font-small text-small text-secondary">
                [{s(sc.on_screen_text)}] {s(sc.visual)}
              </span>
            </Row>
          ))}
          <Label>{t('assistant.card.caption')}</Label>
          <Text>{s(c.caption)}</Text>
          <Label>{t('assistant.card.cta')}</Label>
          <Text>{s(c.cta)}</Text>
        </div>
      );
    case 'post_text':
      return (
        <div className="flex flex-col gap-2">
          <p className="font-title-md text-title-md text-on-secondary-fixed">{s(c.first_line)}</p>
          <Text>{s(c.body)}</Text>
          <Text>{s(c.cta)}</Text>
          <Tags items={strs(c.hashtags)} />
        </div>
      );
    case 'carousel':
      return (
        <div className="flex flex-col gap-2">
          {arr(c.slides).map((sl, n) => (
            <Row key={n} head={t('assistant.card.slide', { n: n + 1 })}>
              <Text>{s(sl.headline)}</Text>
              {s(sl.text) ? <span className="font-small text-small text-secondary">{s(sl.text)}</span> : null}
            </Row>
          ))}
          <Label>{t('assistant.card.caption')}</Label>
          <Text>{s(c.caption)}</Text>
        </div>
      );
    case 'stories':
      return (
        <div className="flex flex-col gap-2">
          {arr(c.frames).map((f, n) => (
            <Row key={n} head={`${t('assistant.card.frame', { n: n + 1 })}${s(f.sticker) && s(f.sticker) !== 'none' ? ` · ${s(f.sticker)}` : ''}`}>
              <Text>{s(f.text)}</Text>
              <span className="font-small text-small text-secondary">
                {s(f.visual)}
                {s(f.sticker_text) ? ` · ${s(f.sticker_text)}` : ''}
              </span>
            </Row>
          ))}
        </div>
      );
    case 'hashtags':
      return (
        <div className="flex flex-col gap-1">
          <Label>{t('assistant.card.pick')}</Label>
          <Tags items={strs(c.pick)} />
          <Label>{t('assistant.card.broad')}</Label>
          <Tags items={strs(c.broad)} />
          <Label>{t('assistant.card.niche')}</Label>
          <Tags items={strs(c.niche)} />
          <Label>{t('assistant.card.local')}</Label>
          <Tags items={strs(c.local)} />
          <Label>{t('assistant.card.searchTerms')}</Label>
          <Text>{strs(c.search_terms).join(', ')}</Text>
        </div>
      );
    case 'bio':
      return (
        <div className="flex flex-col gap-2">
          {arr(c.variants).map((v, n) => (
            <Row key={n} head={`${n + 1}.`}>
              <Text>{s(v.text)}</Text>
              <span className="font-small text-small text-secondary">{s(v.why)}</span>
            </Row>
          ))}
        </div>
      );
    case 'strategy':
      return (
        <div className="flex flex-col gap-2">
          <Label>{t('assistant.card.positioning')}</Label>
          <Text>{s(c.positioning)}</Text>
          <Label>{t('assistant.card.pillars')}</Label>
          {arr(c.pillars).map((p, n) => (
            <Row key={n} head={s(p.name)}>
              <Text>{s(p.description)}</Text>
              <span className="font-small text-small text-secondary">{s(p.example)}</span>
            </Row>
          ))}
          <Label>{t('assistant.card.rhythm')}</Label>
          <Text>{s(c.rhythm)}</Text>
          <Label>{t('assistant.card.growth')}</Label>
          {strs(c.growth).map((g, n) => (
            <Text key={n}>{`• ${g}`}</Text>
          ))}
        </div>
      );
    default:
      return <Text>{s(c.text) || fallback}</Text>;
  }
}
