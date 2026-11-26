import type { ReactNode } from 'react';
import { cn } from './cn';

export interface StepHeaderProps {
  /** 1-based current step. */
  step: number;
  total?: number;
  /** Small label left of the pill, e.g. "Video yaratish (1-qadam)". */
  label?: ReactNode;
  /** Big question under the progress bar, e.g. "Video nima haqida?". */
  title?: ReactNode;
  description?: ReactNode;
  className?: string;
}

/** Studio wizard progress (Stitch yangi_video_1_6): label + "n / 6" pill, segmented bar, title. */
export function StepHeader({ step, total = 6, label, title, description, className }: StepHeaderProps) {
  const current = Math.min(Math.max(step, 1), total);
  return (
    <div className={cn('flex flex-col space-y-space-lg', className)}>
      <div className="flex flex-col space-y-space-sm pt-space-xs">
        <div className="flex items-center justify-between">
          <span className="font-small-bold text-small-bold text-on-surface-variant">{label}</span>
          <span className="font-code-label text-code-label text-on-surface-variant bg-surface-container-high px-space-sm py-space-xs rounded-full">
            {current} / {total}
          </span>
        </div>
        <div
          className="grid gap-space-xs w-full h-1.5"
          style={{ gridTemplateColumns: `repeat(${total}, minmax(0, 1fr))` }}
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={current}
        >
          {Array.from({ length: total }, (_, i) => (
            <div
              key={i}
              data-done={i < current || undefined}
              className={cn('rounded-full', i < current ? 'bg-primary' : 'bg-surface-container-highest')}
            />
          ))}
        </div>
      </div>
      {(title || description) && (
        <div className="flex flex-col space-y-space-xs">
          {title && <h2 className="font-title-lg text-title-lg text-on-surface">{title}</h2>}
          {description && <p className="font-body-default text-body-default text-on-surface-variant">{description}</p>}
        </div>
      )}
    </div>
  );
}
