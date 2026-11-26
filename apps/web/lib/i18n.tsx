'use client';

import { createContext, useCallback, useContext, type ReactNode } from 'react';
import { DEFAULT_LOCALE, t as translate, type Locale, type MessageKey } from '@promtis/core';

const LocaleContext = createContext<Locale>(DEFAULT_LOCALE);

/** Set once in app/[locale]/layout.tsx; client components read it with useLocale()/useT(). */
export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>;
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

export type TFn = (key: MessageKey, vars?: Record<string, string | number>) => string;

/** `const t = useT(); t('common.save')` — client components. Server components use `t(locale, key)` from @promtis/core. */
export function useT(): TFn {
  const locale = useLocale();
  return useCallback<TFn>((key, vars) => translate(locale, key, vars), [locale]);
}
