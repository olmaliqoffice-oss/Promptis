'use client';

import type { ReactNode } from 'react';
import { useT } from '../../lib/i18n';
import { useSession } from '../../lib/session';
import { Button, EmptyState, SkeletonList } from '../ui';

/** Renders children for signed-in users; skeleton while the session loads; sign-in prompt for guests. */
export function GuestGate({ children }: { children: ReactNode }) {
  const t = useT();
  const session = useSession();
  if (session.status === 'loading') return <SkeletonList className="px-margin pt-4" />;
  if (session.status !== 'authed') {
    return (
      <EmptyState
        icon="account_balance_wallet"
        title={t('wallet.guest.hint')}
        action={
          <Button onClick={() => void session.loginDev()} icon="login">
            {t('common.signIn')}
          </Button>
        }
      />
    );
  }
  return <>{children}</>;
}
