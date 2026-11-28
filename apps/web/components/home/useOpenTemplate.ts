'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';
import { useLocale } from '../../lib/i18n';
import { href } from '../../lib/routes';
import { useSession } from '../../lib/session';

/**
 * Template card tap: signed-in users get a new studio project from the template
 * (`POST /studio/projects {source:'template'}` → `/create/<id>/idea`); guests or any failure
 * fall back to the studio hub `/create`.
 */
export function useOpenTemplate() {
  const router = useRouter();
  const locale = useLocale();
  const { status, authedFetch } = useSession();
  return useCallback(
    async (templateId: string) => {
      if (status === 'authed') {
        try {
          const p = await authedFetch<{ id: string }>('/studio/projects', {
            method: 'POST',
            body: { source: 'template', templateId, language: locale },
          });
          router.push(href(locale, `/create/${p.id}/idea`));
          return;
        } catch {
          // studio unavailable: open the hub instead
        }
      }
      router.push(href(locale, '/create'));
    },
    [status, authedFetch, router, locale],
  );
}
