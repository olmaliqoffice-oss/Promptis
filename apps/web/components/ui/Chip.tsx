import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';
import { Icon } from './Icon';

export type ChipTint = 'coral' | 'blue' | 'violet' | 'mint';

const DOT: Record<ChipTint, string> = {
  coral: 'bg-[#FE5A35]',
  blue: 'bg-[#2E8CFE]',
  violet: 'bg-[#7C5CFF]',
  mint: 'bg-[#1FBF95]',
};

export type ChipProps = {
  selected?: boolean;
  /** Category dot before the label (Promptlar filter chips). */
  dot?: ChipTint;
  icon?: string;
  children: ReactNode;
  className?: string;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>;

/**
 * Filter chip (Stitch promptlar_1): 32px pill. Selected = ink fill + white text; unselected = white
 * with linen border. Renders a <button aria-pressed>.
 */
export function Chip({ selected = false, dot, icon, children, className, type = 'button', ...rest }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={cn(
        'shrink-0 h-10 rounded-full flex items-center gap-1.5 shadow-sm active:scale-95 transition-transform',
        selected
          ? 'px-4 bg-on-secondary-fixed text-on-primary font-small-bold text-small'
          : 'px-3.5 bg-surface-container-lowest text-secondary hover:text-on-secondary-fixed font-body-medium text-small border border-[#eee8df]',
        className,
      )}
      {...rest}
    >
      {dot && <span className={cn('w-1.5 h-1.5 rounded-full', DOT[dot])} aria-hidden="true" />}
      {icon && <Icon name={icon} className="text-[16px]" />}
      {children}
    </button>
  );
}

/** Horizontal, edge-to-edge scrolling chip row (bleeds into the 20px page margin like Stitch). */
export function ChipRow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none -mx-margin px-margin', className)}>
      {children}
    </div>
  );
}
