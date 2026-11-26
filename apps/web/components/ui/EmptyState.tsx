import type { ReactNode } from 'react';
import { cn } from './cn';
import { IconTile, type Tint } from './Card';

export interface EmptyStateProps {
  icon?: string;
  tint?: Tint;
  title: ReactNode;
  description?: ReactNode;
  /** Usually a <Button> or <ButtonLink>. */
  action?: ReactNode;
  className?: string;
}

/** Centered empty/error state: tinted icon tile, title, text, optional action. */
export function EmptyState({ icon = 'inbox', tint = 'blue', title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center text-center gap-3 px-margin py-10', className)}>
      <IconTile icon={icon} tint={tint} size="lg" />
      <h2 className="font-section-heading text-section-heading text-on-secondary-fixed">{title}</h2>
      {description && <p className="font-body-default text-small text-secondary max-w-[280px]">{description}</p>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}
