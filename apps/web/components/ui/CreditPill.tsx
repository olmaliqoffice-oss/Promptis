import Link from 'next/link';
import { cn } from './cn';

export interface CreditPillProps {
  /** Credits; `null` renders a loading shimmer in the same footprint. */
  value: number | null;
  /**
   * `header`: 32px white pill with shadow (app header).
   * `card`: 24px pill on surface-container-low (carousel cards).
   * `row`: 28px pill on surface-container (list rows).
   */
  variant?: 'header' | 'card' | 'row';
  /** Makes the pill a link (header pill -> wallet). */
  href?: string;
  className?: string;
  label?: string;
}

const STYLES = {
  header: {
    box: 'h-10 px-space-sm bg-surface-container-lowest rounded-full flex items-center gap-1.5 shadow-[0_1px_2px_rgba(31,27,22,0.06)]',
    dot: 'w-2 h-2',
    text: 'font-small-bold text-small-bold text-on-secondary-fixed',
  },
  card: {
    box: 'h-6 px-2 bg-surface-container-low rounded-full flex items-center gap-1',
    dot: 'w-1.5 h-1.5',
    text: 'font-small-bold text-caption text-on-secondary-fixed',
  },
  row: {
    box: 'h-7 px-2.5 bg-surface-container rounded-full flex items-center gap-1.5 shadow-[0_1px_2px_rgba(31,27,22,0.04)]',
    dot: 'w-2 h-2',
    text: 'font-small-bold text-small text-on-secondary-fixed',
  },
} as const;

/** Yellow dot + number (DESIGN.md "Credit Counter Pill"). */
export function CreditPill({ value, variant = 'header', href, className, label }: CreditPillProps) {
  const s = STYLES[variant];
  const inner = (
    <>
      <span className={cn(s.dot, 'rounded-full bg-primary-container inline-block')} aria-hidden="true" />
      {value === null ? (
        <span className="h-3 w-5 animate-pulse rounded-full bg-surface-container-high" />
      ) : (
        <span className={s.text}>{value}</span>
      )}
    </>
  );
  const cls = cn(s.box, className);
  if (href)
    return (
      <Link href={href} className={cls} aria-label={label} data-testid="credit-pill">
        {inner}
      </Link>
    );
  return (
    <span className={cls} aria-label={label} data-testid="credit-pill">
      {inner}
    </span>
  );
}
