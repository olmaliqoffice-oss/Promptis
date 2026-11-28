'use client';

import { EmptyState } from '../../components/ui/EmptyState';
import { ButtonLink } from '../../components/ui/Button';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';

/** Localized 404 (rendered inside the locale layout for any unknown path under a valid locale). */
export default function NotFound() {
  const t = useT();
  const locale = useLocale();
  return (
    <EmptyState
      icon="search_off"
      title={t('common.pageNotFound')}
      action={
        <ButtonLink href={href(locale)} icon="home">
          {t('common.goHome')}
        </ButtonLink>
      }
    />
  );
}
