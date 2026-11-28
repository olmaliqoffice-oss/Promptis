'use client';

import type { MessageKey } from '@promtis/core';
import type { ReactNode } from 'react';
import { useT } from '../../lib/i18n';
import { useSession } from '../../lib/session';
import { Button, EmptyState, SkeletonList } from '../ui';

/** Children for signed-in users; skeleton while the session loads; a "Kirish" prompt for guests. */
export function SignInGate({
  children,
  icon = 'person',
  titleKey = 'common.signInNeeded',
  hintKey,
}: {
  children: ReactNode;
  icon?: string;
  titleKey?: MessageKey;
  hintKey?: MessageKey;
}) {
  const t = useT();
  const session = useSession();
  if (session.status === 'loading') return <SkeletonList className="px-margin pt-4" />;
  if (session.status !== 'authed') {
    return (
      <EmptyState
        icon={icon}
        title={t(titleKey)}
        description={hintKey ? t(hintKey) : undefined}
        action={
          <Button onClick={() => void session.loginDev().catch(() => {})} icon="login">
            {t('common.signIn')}
          </Button>
        }
      />
    );
  }
  return <>{children}</>;
}
