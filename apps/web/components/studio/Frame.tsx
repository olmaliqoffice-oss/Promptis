'use client';

import type { MessageKey } from '@promtis/core';
import type { ReactNode } from 'react';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { AppHeader, ButtonLink, EmptyState, SkeletonList, StepHeader } from '../ui';
import { useProject } from './studio';

type P = ReturnType<typeof useProject>;

/** Wizard page chrome: header (X to the hub), step progress, content, sticky bottom action. */
export function Frame({
  titleKey,
  step,
  stepLabelKey,
  title,
  description,
  footer,
  children,
  back,
}: {
  titleKey: MessageKey;
  step?: number;
  stepLabelKey?: MessageKey;
  title?: ReactNode;
  description?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  back?: string;
}) {
  const t = useT();
  return (
    <>
      <AppHeader variant="wizard" title={t(titleKey)} closeHref="/create" />
      <div className="px-margin pt-2 pb-28 flex flex-col gap-5">
        {step ? <StepHeader step={step} label={stepLabelKey ? t(stepLabelKey, { n: step }) : t('studio.step.label', { n: step })} title={title} description={description} /> : null}
        {children}
        {back ? <span className="sr-only">{back}</span> : null}
      </div>
      {footer ? (
        <div className="fixed bottom-0 inset-x-0 z-30 mx-auto w-full max-w-[480px] bg-surface/90 backdrop-blur-xl px-margin pt-3 pb-safe shadow-[0_-1px_8px_rgba(31,27,22,0.05)]">{footer}</div>
      ) : null}
    </>
  );
}

/** Loading / not-found guard: renders children only when the project exists. */
export function WithProject({ p, children }: { p: P; children: (project: NonNullable<P['project']>) => ReactNode }) {
  const t = useT();
  const locale = useLocale();
  if (p.loading) return <SkeletonList className="px-margin pt-6" rows={4} />;
  if (!p.project)
    return (
      <EmptyState
        icon="search_off"
        title={t('studio.notFound')}
        action={
          <ButtonLink href={href(locale, '/create')} variant="primary">
            {t('studio.title')}
          </ButtonLink>
        }
      />
    );
  return <>{children(p.project)}</>;
}
