import type { CSSProperties } from 'react';
import { cn } from './cn';

export interface IconProps {
  /** Material Symbols ligature name, e.g. `notifications`, `arrow_back`, `play_arrow`. */
  name: string;
  /** Filled variant (Stitch: `style="font-variation-settings: 'FILL' 1"`). */
  fill?: boolean;
  /** Pixel size. Omit to size with a class (`text-[22px]`); default 24px. */
  size?: number;
  /** Stroke weight 100–700 (default 400). */
  weight?: number;
  className?: string;
  /** Accessible name. Without it the icon is decorative (aria-hidden). */
  label?: string;
}

/**
 * Material Symbols Outlined icon. Port Stitch `<span class="material-symbols-outlined text-[22px]">home</span>`
 * as `<Icon name="home" className="text-[22px]" />` (never copy the raw class; see globals.css).
 */
export function Icon({ name, fill = false, size, weight, className, label }: IconProps) {
  const style = {
    ...(size ? { fontSize: size } : null),
    ...(fill ? { '--ms-fill': 1 } : null),
    ...(weight ? { '--ms-wght': weight } : null),
  } as CSSProperties;
  return (
    <span
      className={cn('ms-icon', className)}
      style={style}
      data-icon={name}
      {...(label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true })}
    >
      {name}
    </span>
  );
}
