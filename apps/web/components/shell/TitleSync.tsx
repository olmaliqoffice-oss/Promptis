'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { useT } from '../../lib/i18n';
import { stripLocale } from '../../lib/routes';
import { documentTitle, titleKeyFor } from '../../lib/titles';

/** Keeps `document.title` in step with the current screen ("Hamyon · Promtis") in the active locale. */
export function TitleSync() {
  const pathname = usePathname();
  const t = useT();
  useEffect(() => {
    const key = titleKeyFor(stripLocale(pathname ?? '/'));
    document.title = documentTitle(key ? t(key) : null, t('common.brand'));
  }, [pathname, t]);
  return null;
}
