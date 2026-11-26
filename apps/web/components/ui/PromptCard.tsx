'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useLocale, useT } from '../../lib/i18n';
import { fileUrl } from '../../lib/api';
import { formatCompact, formatRating } from '../../lib/format';
import { Badge } from './Badge';
import { cn } from './cn';
import { CreditPill } from './CreditPill';
import { Icon } from './Icon';

/** View model for a prompt card. Map API rows to this in your screen. */
export interface PromptCardData {
  id: string;
  title: string;
  /** Carousel: author/business name. List: model name (e.g. "Kling 1.5"). */
  subtitle?: string;
  imageUrl?: string | null;
  /** Credits; 0 = free (shows "Bepul"). */
  price: number;
  proven?: boolean;
  /** Closed recipe (prompt text hidden) — coral lock tag in the list variant. */
  closed?: boolean;
  rating?: number | null;
  ratingCount?: number;
  /** Copies/uses (list variant shows "3,4 ming"). */
  uses?: number;
  /** One-line prompt excerpt in JetBrains Mono (row variant). */
  preview?: string;
  /** Small glyph in the thumbnail corner (list variant), Material Symbols name. */
  kindIcon?: string;
  saved?: boolean;
}

export interface PromptCardProps {
  prompt: PromptCardData;
  /**
   * `carousel`: 150px 9:14 reel card (home "Siz uchun").
   * `row`: compact row with code preview (home "Ommabop promptlar").
   * `list`: 80x100 thumb row with tags (Promptlar tab).
   */
  variant?: 'carousel' | 'row' | 'list';
  href?: string;
  /** Bookmark toggle (carousel variant). */
  onToggleSave?: (id: string) => void;
  className?: string;
}

function Thumb({ src: raw, alt, className, children }: { src?: string | null; alt: string; className: string; children?: ReactNode }) {
  const src = fileUrl(raw);
  return (
    <div className={cn('relative overflow-hidden bg-surface-container shrink-0', className)}>
      {src ? (
        // plain <img>: images come from the API / storage with arbitrary hosts
        <img alt={alt} src={src} className="w-full h-full object-cover" loading="lazy" />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-outline-variant">
          <Icon name="image" className="text-[28px]" />
        </div>
      )}
      {children}
    </div>
  );
}

function Wrap({ href, className, children }: { href?: string; className: string; children: ReactNode }) {
  if (href)
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  return <article className={className}>{children}</article>;
}

function Price({ price, variant }: { price: number; variant: 'card' | 'row' }) {
  if (price === 0) return <Badge variant="free" className={variant === 'row' ? 'px-2.5 py-1' : undefined} />;
  return <CreditPill value={price} variant={variant} />;
}

export function PromptCard({ prompt: p, variant = 'list', href, onToggleSave, className }: PromptCardProps) {
  const locale = useLocale();
  const t = useT();

  if (variant === 'carousel')
    return (
      <Wrap
        href={href}
        className={cn(
          'w-[150px] shrink-0 bg-surface-container-lowest rounded-[20px] shadow-[0_1px_2px_rgba(31,27,22,0.06)] overflow-hidden flex flex-col active:scale-[0.98] transition-transform',
          className,
        )}
      >
        <Thumb src={p.imageUrl} alt={p.title} className="w-full aspect-[9/14]">
          {p.proven && <Badge variant="proven" className="absolute top-2.5 left-2.5 shadow-sm" />}
          <div className="absolute bottom-2 right-2 w-7 h-7 rounded-full bg-surface-container-lowest/85 backdrop-blur-md flex items-center justify-center text-on-secondary-fixed">
            <Icon name="play_arrow" fill className="text-[16px]" />
          </div>
        </Thumb>
        <div className="p-3 flex flex-col gap-1.5 flex-1 justify-between">
          <div>
            <h3 className="font-small-bold text-small-bold text-on-secondary-fixed line-clamp-1">{p.title}</h3>
            {p.subtitle && <p className="font-caption text-caption text-secondary truncate mt-0.5">{p.subtitle}</p>}
          </div>
          <div className="pt-1 flex items-center justify-between">
            <Price price={p.price} variant="card" />
            {onToggleSave ? (
              <button
                type="button"
                aria-pressed={!!p.saved}
                aria-label={t('common.save')}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onToggleSave(p.id);
                }}
                className="text-secondary"
              >
                <Icon name={p.saved ? 'bookmark' : 'bookmark_border'} fill={p.saved} className="text-[18px]" />
              </button>
            ) : (
              <Icon name={p.saved ? 'bookmark' : 'bookmark_border'} fill={p.saved} className="text-[18px] text-secondary" />
            )}
          </div>
        </div>
      </Wrap>
    );

  const rating =
    p.rating != null ? (
      <div className="flex items-center gap-1">
        <Icon name="star" fill className="text-[14px] text-primary-container" />
        {variant === 'list' ? (
          <>
            <span className="font-bold text-on-secondary-fixed">{formatRating(locale, p.rating)}</span>
            <span>
              {p.ratingCount != null && `(${p.ratingCount})`}
              {p.uses != null && ` · ${formatCompact(locale, p.uses)}`}
            </span>
          </>
        ) : (
          <>
            <span className="font-caption text-caption text-secondary">{formatRating(locale, p.rating)}</span>
            {p.ratingCount != null && <span className="font-caption text-caption text-secondary">· {p.ratingCount}</span>}
          </>
        )}
      </div>
    ) : null;

  if (variant === 'row')
    return (
      <Wrap
        href={href}
        className={cn(
          'w-full bg-surface-container-lowest rounded-[16px] p-3 shadow-[0_1px_2px_rgba(31,27,22,0.06)] flex items-center gap-3 active:scale-[0.99] transition-transform',
          className,
        )}
      >
        <Thumb src={p.imageUrl} alt={p.title} className="w-14 h-14 rounded-xl" />
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <h3 className="font-small-bold text-small text-on-secondary-fixed truncate">{p.title}</h3>
          {p.preview && (
            <p className="font-code-preview text-code-preview text-secondary truncate bg-surface-container-low px-2 py-0.5 rounded-md">
              {p.preview}
            </p>
          )}
          {rating && <div className="flex items-center gap-2 mt-0.5">{rating}</div>}
        </div>
        <div className="shrink-0 flex items-center ml-1">
          <Price price={p.price} variant="row" />
        </div>
      </Wrap>
    );

  return (
    <Wrap
      href={href}
      className={cn(
        'bg-surface-container-lowest rounded-2xl p-3 shadow-[0_2px_8px_rgba(31,27,22,0.04)] border border-[#f0ece4] flex gap-3.5 items-center active:scale-[0.99] transition-transform cursor-pointer',
        className,
      )}
    >
      <Thumb src={p.imageUrl} alt={p.title} className="w-20 h-[100px] rounded-xl">
        {p.kindIcon && (
          <span className="absolute top-1.5 left-1.5 w-5 h-5 rounded-md bg-surface-container-lowest/85 backdrop-blur-sm flex items-center justify-center text-on-secondary-fixed">
            <Icon name={p.kindIcon} className="text-[12px]" />
          </span>
        )}
      </Thumb>
      <div className="flex flex-col flex-1 min-w-0 justify-between h-[100px] py-0.5">
        <div>
          <h2 className="font-title-md text-[15px] leading-5 text-on-secondary-fixed font-bold truncate">{p.title}</h2>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            {p.closed ? <Badge variant="closed" shape="tag" /> : p.proven && <Badge variant="proven" shape="tag" />}
            {p.subtitle && <span className="font-caption text-caption text-secondary">{p.subtitle}</span>}
          </div>
        </div>
        <div className="flex items-center justify-between text-secondary">
          <div className="flex items-center gap-1 font-caption text-caption">{rating}</div>
          {p.price === 0 ? (
            <span className="rounded-full px-2 py-0.5 bg-[#E6F8F3] text-[#0A966C] font-small-bold text-caption font-semibold">
              {t('common.free')}
            </span>
          ) : (
            <CreditPill value={p.price} variant="card" />
          )}
        </div>
      </div>
    </Wrap>
  );
}
