'use client';

import type { MessageKey } from '@promtis/core';
import type { ReactNode } from 'react';
import { useT } from '../../lib/i18n';
import { AppHeader } from './AppHeader';

export interface PlaceholderPageProps {
  /** i18n key of the screen title. */
  titleKey: MessageKey;
  /**
   * Header to render: `home` (tab roots), `page` (back + title, default), `wizard` (title + X),
   * or `none` (screen draws its own, e.g. /welcome).
   */
  header?: 'home' | 'page' | 'wizard' | 'none';
  /** Fallback for the back arrow on deep links (locale-less path). */
  backHref?: string;
  children?: ReactNode;
}

/**
 * Skeleton screen used by every route until its wave-2 owner builds it: correct header + the title.
 * Replace the whole page body when you build the screen.
 */
export function PlaceholderPage({ titleKey, header = 'page', backHref, children }: PlaceholderPageProps) {
  const t = useT();
  const title = t(titleKey);
  return (
    <>
      {header === 'home' && <AppHeader variant="home" />}
      {header === 'page' && <AppHeader variant="page" title={title} backHref={backHref} />}
      {header === 'wizard' && <AppHeader variant="wizard" title={t('studio.wizard')} />}
      <div className="px-margin pt-4 pb-8 flex flex-col gap-3" data-placeholder={titleKey}>
        {header !== 'page' && <h1 className="font-title-lg text-title-lg text-on-secondary-fixed">{title}</h1>}
        {children}
      </div>
    </>
  );
}
