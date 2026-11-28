'use client';

import type { MessageKey } from '@promtis/core';
import type { ReactNode } from 'react';
import { Suspense } from 'react';
import { useT } from '../../lib/i18n';
import { AppHeader } from '../ui/AppHeader';

/** Back-arrow header with a localized title + Suspense (children read search params). */
export function PageShell({ titleKey, backHref = '/prompts', children }: { titleKey: MessageKey; backHref?: string; children: ReactNode }) {
  const t = useT();
  return (
    <>
      <AppHeader variant="page" title={t(titleKey)} backHref={backHref} />
      <Suspense>{children}</Suspense>
    </>
  );
}
