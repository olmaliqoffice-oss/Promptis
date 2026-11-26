'use client';

import type { ReactNode } from 'react';
import type { MessageKey } from '@promtis/core';
import { useT } from '../../lib/i18n';
import { cn } from './cn';
import { Icon } from './Icon';

export type BadgeVariant = 'proven' | 'free' | 'paid' | 'closed' | 'new';

export interface BadgeProps {
  variant: BadgeVariant;
  /**
   * `pill`: rounded-full (home carousel overlay, price slot of list rows).
   * `tag`: rounded-md with icon (Promptlar list rows).
   */
  shape?: 'pill' | 'tag';
  /** Override the default localized label. */
  children?: ReactNode;
  className?: string;
}

const LABEL: Record<BadgeVariant, MessageKey> = {
  proven: 'common.proven',
  free: 'common.free',
  paid: 'common.paid',
  closed: 'common.closedRecipe',
  new: 'common.new',
};

// Class strings copied from Stitch: home (pill) and promptlar_1 (tag).
const PILL: Record<BadgeVariant, string> = {
  proven: 'px-2 py-0.5 rounded-full bg-[#E3F8F1] text-[#1FBF95] font-caption text-caption font-bold',
  free: 'px-2 py-0.5 rounded-full bg-[#E3F8F1] text-[#1FBF95] font-small-bold text-caption',
  paid: 'px-2 py-0.5 rounded-full bg-surface-container text-on-secondary-fixed font-small-bold text-caption',
  closed: 'px-2 py-0.5 rounded-full bg-[#FEF3EB] text-[#D85A21] font-small-bold text-caption',
  new: 'px-2.5 py-0.5 rounded-full bg-primary-container text-on-primary-container font-caption text-caption font-bold',
};
const TAG: Record<BadgeVariant, string> = {
  proven: 'bg-[#E6F8F3] text-[#0A966C]',
  free: 'bg-[#E6F8F3] text-[#0A966C]',
  paid: 'bg-surface-container text-on-secondary-fixed',
  closed: 'bg-[#FEF3EB] text-[#D85A21]',
  new: 'bg-primary-container text-on-primary-container',
};
const TAG_ICON: Partial<Record<BadgeVariant, { name: string; fill?: boolean }>> = {
  proven: { name: 'verified', fill: true },
  closed: { name: 'lock' },
};

/** Status badges: Isbotlangan ✓ (mint), Bepul, Pullik, Yopiq retsept (coral + lock), Yangi. */
export function Badge({ variant, shape = 'pill', children, className }: BadgeProps) {
  const t = useT();
  const label = children ?? t(LABEL[variant]);
  if (shape === 'tag') {
    const icon = TAG_ICON[variant];
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-caption text-[11px] font-semibold',
          TAG[variant],
          className,
        )}
      >
        {icon && <Icon name={icon.name} fill={icon.fill} className="text-[11px]" />}
        {label}
      </span>
    );
  }
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap', PILL[variant], className)}>
      {variant === 'proven' && <span aria-hidden="true">✓</span>}
      {label}
    </span>
  );
}
