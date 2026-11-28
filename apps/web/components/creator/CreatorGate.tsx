'use client';

import type { ReactNode } from 'react';
import { useLocale, useT } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useApi } from '../../lib/useApi';
import { SignInGate } from '../profile/SignInGate';
import { Button, ButtonLink, EmptyState, SkeletonList } from '../ui';
import type { CreatorDto } from './types';

/** Signed-in + active creator required: guests get "Kirish", non-creators a link to apply. */
export function CreatorGate({ children }: { children: (creator: CreatorDto) => ReactNode }) {
  return (
    <SignInGate icon="storefront" titleKey="creator.guest">
      <Inner>{children}</Inner>
    </SignInGate>
  );
}

function Inner({ children }: { children: (creator: CreatorDto) => ReactNode }) {
  const t = useT();
  const locale = useLocale();
  const { data, loading, error, reload } = useApi<{ creator: CreatorDto | null }>('/creator/me', { auth: true });
  if (loading) return <SkeletonList className="px-margin pt-4" rows={4} />;
  if (!data)
    return (
      <EmptyState icon="cloud_off" title={error?.isNetwork ? t('common.offline') : t('common.error')} action={<Button onClick={() => void reload()}>{t('common.retry')}</Button>} />
    );
  if (!data.creator)
    return (
      <EmptyState
        icon="storefront"
        title={t('creator.needCreator')}
        action={
          <ButtonLink href={href(locale, '/creator/apply')} icon="arrow_forward">
            {t('creator.apply.title')}
          </ButtonLink>
        }
      />
    );
  if (data.creator.status !== 'active') return <EmptyState icon="block" tint="coral" title={t('creator.blocked')} />;
  return <>{children(data.creator)}</>;
}
