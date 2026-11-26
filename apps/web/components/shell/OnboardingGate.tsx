'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import { useLocale } from '../../lib/i18n';
import { href, stripLocale } from '../../lib/routes';
import { useSession, type SessionValue } from '../../lib/session';

/** Paths that never redirect to onboarding. */
const EXEMPT = ['/welcome', '/help'];

/**
 * Pure decision: where should this session go? Returns a locale-less path or null (stay).
 * Only an authed user whose `/me` explicitly says `onboardedAt: null` is sent to /welcome — users
 * from an API that doesn't return the field yet (undefined) are left alone.
 */
export function onboardingRedirect(
  session: Pick<SessionValue, 'status' | 'user'>,
  path: string,
): string | null {
  if (session.status !== 'authed' || !session.user) return null;
  if (EXEMPT.some((p) => path === p || path.startsWith(`${p}/`))) return null;
  return session.user.onboardedAt === null ? '/welcome' : null;
}

/** Client guard in the root layout: authed users without `onboardedAt` land on /welcome. */
export function OnboardingGate({ children }: { children: ReactNode }) {
  const session = useSession();
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const locale = useLocale();
  const target = onboardingRedirect(session, stripLocale(pathname));

  useEffect(() => {
    if (target) router.replace(href(locale, target));
  }, [target, router, locale]);

  return <>{children}</>;
}
