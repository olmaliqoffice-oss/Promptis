'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { fileUrl } from '../../lib/api';
import { useT } from '../../lib/i18n';
import { cn } from './cn';
import { Icon } from './Icon';

export interface TemplateCardData {
  id: string;
  title: string;
  /** Author / business shown under the title on the cover. */
  author?: string;
  coverUrl?: string | null;
  /** Credits per render (0 = free). */
  price: number;
  proven?: boolean;
  /** Caption under the cover, e.g. "Video shablon" or "30 s". */
  caption?: string;
}

/** 9:16 video template card (Stitch qidiruv "Shablonlar"): cover with play button, title overlay, price. */
export function TemplateCard({
  template: tp,
  href,
  className,
}: {
  template: TemplateCardData;
  href?: string;
  className?: string;
}) {
  const t = useT();
  const cls = cn(
    'w-[172px] shrink-0 bg-surface-container-lowest rounded-[18px] p-2 flex flex-col shadow-[0_2px_6px_rgba(31,27,22,0.06)] active:scale-[0.98] transition-transform',
    className,
  );
  const body: ReactNode = (
    <>
      <div className="relative w-full aspect-[9/16] rounded-2xl overflow-hidden bg-surface-dim">
        {tp.coverUrl && (
          // plain <img>: covers come from storage with arbitrary hosts
          <img alt={tp.title} className="w-full h-full object-cover" src={fileUrl(tp.coverUrl) ?? undefined} loading="lazy" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
        {tp.proven && (
          <div className="absolute top-2 left-2 bg-[#E3F8F1] text-[#1FBF95] px-2 py-0.5 rounded-full font-caption text-caption flex items-center gap-1 shadow-sm">
            <Icon name="verified" className="text-[12px]" />
            {t('common.proven')}
          </div>
        )}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full bg-surface-container-lowest/90 backdrop-blur-sm text-on-secondary-fixed flex items-center justify-center shadow-md">
            <Icon name="play_arrow" fill className="text-[22px] ml-0.5" />
          </div>
        </div>
        <div className="absolute bottom-2.5 left-2.5 right-2.5">
          <p className="font-small-bold text-small-bold text-surface-container-lowest leading-tight line-clamp-1">{tp.title}</p>
          {tp.author && <p className="font-caption text-caption text-surface-dim truncate mt-0.5">{tp.author}</p>}
        </div>
      </div>
      <div className="mt-2 px-1 flex items-center justify-between">
        <span className="font-caption text-caption text-secondary">{tp.caption}</span>
        {tp.price === 0 ? (
          <span className="font-small-bold text-caption text-[#1FBF95] bg-[#E3F8F1] px-2 py-0.5 rounded-full">{t('common.free')}</span>
        ) : (
          <div className="h-5 px-2 rounded-full bg-surface-container flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-primary-container" aria-hidden="true" />
            <span className="font-code-label text-code-label text-on-secondary-fixed">{tp.price}</span>
          </div>
        )}
      </div>
    </>
  );
  if (href)
    return (
      <Link href={href} className={cls}>
        {body}
      </Link>
    );
  return <article className={cls}>{body}</article>;
}
