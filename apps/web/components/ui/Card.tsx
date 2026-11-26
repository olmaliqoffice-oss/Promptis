import Link from 'next/link';
import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';
import { Icon } from './Icon';

export type CardProps = {
  /** `none` | `sm` (p-3) | `md` (p-4, default) | `lg` (p-5). */
  padding?: 'none' | 'sm' | 'md' | 'lg';
  /** 1px linen border (DESIGN.md card) in addition to the grounding shadow. */
  bordered?: boolean;
  /** Turns the card into a link with the Stitch press effect. */
  href?: string;
  children: ReactNode;
  className?: string;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'className'>;

const PAD = { none: '', sm: 'p-3', md: 'p-4', lg: 'p-5' } as const;

/** White sheet on paper: 20px radius + `shadow-[0_1px_2px_rgba(31,27,22,0.06)]` (Stitch home cards). */
export function Card({ padding = 'md', bordered = false, href, children, className, ...rest }: CardProps) {
  const cls = cn(
    'block bg-surface-container-lowest rounded-[20px] shadow-[0_1px_2px_rgba(31,27,22,0.06)]',
    bordered && 'border border-line',
    PAD[padding],
    href && 'active:scale-[0.99] transition-transform',
    className,
  );
  if (href)
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  return (
    <div className={cls} {...rest}>
      {children}
    </div>
  );
}

export type Tint = 'coral' | 'blue' | 'violet' | 'mint';
const TILE: Record<Tint, string> = {
  coral: 'bg-[#FFEDE7] text-[#FE5A35]',
  blue: 'bg-[#E8F1FF] text-[#2E8CFE]',
  violet: 'bg-[#F0ECFF] text-[#7C5CFF]',
  mint: 'bg-[#E3F8F1] text-[#1FBF95]',
};

/** Category icon tile: coral=video, blue=prompts, violet=assistant, mint=success. `md` = 40px/12px radius (DESIGN.md). */
export function IconTile({
  icon,
  tint,
  size = 'md',
  className,
}: {
  icon: string;
  tint: Tint;
  size?: 'md' | 'lg';
  className?: string;
}) {
  const box = size === 'lg' ? 'w-14 h-14 rounded-[16px]' : 'w-10 h-10 rounded-[12px]';
  return (
    <div className={cn(box, 'flex items-center justify-center shrink-0', TILE[tint], className)}>
      <Icon name={icon} className={size === 'lg' ? 'text-[28px]' : 'text-[22px]'} />
    </div>
  );
}
