import type { CSSProperties } from 'react';
import { cn } from './cn';

/** Warm shimmer block. Size it with classes: `<Skeleton className="h-5 w-32 rounded-full" />`. */
export function Skeleton({ className, style }: { className?: string; style?: CSSProperties }) {
  return (
    <div
      aria-hidden="true"
      data-testid="skeleton"
      style={style}
      className={cn('animate-pulse rounded-xl bg-surface-container-high', className)}
    />
  );
}

/** Skeleton for a list of PromptCard rows. */
export function SkeletonList({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-3', className)} role="status" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <div
          key={i}
          className="w-full bg-surface-container-lowest rounded-[16px] p-3 shadow-[0_1px_2px_rgba(31,27,22,0.06)] flex items-center gap-3"
        >
          <Skeleton className="w-14 h-14 shrink-0" />
          <div className="flex-1 flex flex-col gap-2">
            <Skeleton className="h-3.5 w-3/4 rounded-full" />
            <Skeleton className="h-3 w-1/2 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
