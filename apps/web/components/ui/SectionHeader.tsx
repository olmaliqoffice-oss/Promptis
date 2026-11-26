'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { useT } from '../../lib/i18n';
import { cn } from './cn';
import { Icon } from './Icon';

export interface SectionHeaderProps {
  title: ReactNode;
  /** Shows "Hammasi >" linking here. */
  href?: string;
  /** Custom right side instead of the link (e.g. "Haftalik trend" caption or a badge). */
  aside?: ReactNode;
  /** Heading level (default h2). */
  as?: 'h2' | 'h3';
  className?: string;
}

/** Section title row from Stitch home: "Siz uchun ........ Hammasi >". */
export function SectionHeader({ title, href, aside, as: H = 'h2', className }: SectionHeaderProps) {
  const t = useT();
  return (
    <div className={cn('flex items-center justify-between', className)}>
      <H className="font-section-heading text-section-heading text-on-secondary-fixed">{title}</H>
      {aside ??
        (href && (
          <Link
            href={href}
            className="font-small-bold text-small text-tertiary flex items-center gap-0.5 hover:underline active:opacity-75"
          >
            {t('common.seeAll')}
            <Icon name="chevron_right" className="text-[16px]" />
          </Link>
        ))}
    </div>
  );
}
