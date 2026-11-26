'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { ApiError, apiFetch } from './api';
import { getTelegramWebApp } from './telegram';

export interface Balance {
  cash: number;
  bonus: number;
  reserved: number;
  available: number;
}

export type SessionStatus = 'guest' | 'loading' | 'authed' | 'error';

interface SessionValue {
  status: SessionStatus;
  balance: Balance | null;
}

interface MeResponse {
  balance: Balance;
}
interface AuthResponse extends MeResponse {
  token: string;
}

const TOKEN_KEY = 'promtis.token';

const SessionContext = createContext<SessionValue>({ status: 'loading', balance: null });

export function useSession(): SessionValue {
  return useContext(SessionContext);
}

function readStoredToken(): string | null {
  try {
    return sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

function storeToken(token: string | null) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    // storage unavailable: token stays in memory only
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState<SessionValue>({ status: 'loading', balance: null });
  const started = useRef(false);
  // Token is held in memory (and mirrored to sessionStorage); never logged.
  const token = useRef<string | null>(null);

  useEffect(() => {
    // Guard against React StrictMode double-invoking effects: auth runs once per page load.
    if (started.current) return;
    started.current = true;

    const webApp = getTelegramWebApp();
    const initData = webApp?.initData ?? '';
    const inTelegram = initData !== '';
    if (inTelegram) {
      webApp?.ready();
      webApp?.expand();
    }

    async function run() {
      token.current = readStoredToken();
      if (token.current) {
        try {
          const me = await apiFetch<MeResponse>('/me', {
            headers: { Authorization: `Bearer ${token.current}` },
          });
          setValue({ status: 'authed', balance: me.balance });
          return;
        } catch (err) {
          token.current = null;
          storeToken(null);
          if (!(err instanceof ApiError && err.status === 401)) {
            setValue({ status: 'error', balance: null });
            return;
          }
        }
      }
      if (!inTelegram) {
        setValue({ status: 'guest', balance: null });
        return;
      }
      try {
        const auth = await apiFetch<AuthResponse>('/auth/telegram', {
          method: 'POST',
          body: JSON.stringify({ initData }),
        });
        token.current = auth.token;
        storeToken(auth.token);
        setValue({ status: 'authed', balance: auth.balance });
      } catch {
        setValue({ status: 'error', balance: null });
      }
    }
    void run();
  }, []);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
