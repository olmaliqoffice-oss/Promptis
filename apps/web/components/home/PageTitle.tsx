'use client';

import type { MessageKey } from '@promtis/core';
import { useT } from '../../lib/i18n';
import { AppHeader } from '../ui/AppHeader';

/** Client wrapper so server pages can render the translated back-arrow header. */
export function PageTitle({ titleKey }: { titleKey: MessageKey }) {
  const t = useT();
  return <AppHeader variant="page" title={t(titleKey)} />;
}
