'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { ApiError, apiFetch, type ApiFetchOptions } from './api';
import { getTelegramWebApp, initTelegramChrome } from './telegram';

export interface Balance {
  cash: number;
  bonus: number;
  reserved: number;
  available: number;
}

export type UserRole = 'user' | 'creator' | 'moderator' | 'admin';

/** `GET /me` user. Only id/locale are guaranteed; the rest arrive with the backend's §5.1 fields. */
export interface SessionUser {
  id: string;
  locale: string;
  displayName?: string | null;
  avatarUrl?: string | null;
  role?: UserRole;
  persona?: string | null;
  niches?: string[];
  onboardedAt?: string | null;
  referralCode?: string;
  /** Optional: unread notification count; the home header shows the bell dot when > 0. */
  unreadNotifications?: number;
}

/**
 * - `loading`: first auth attempt in flight.
 * - `guest`: no session (browser without a token). Browse public data; call `loginDev()` to sign in.
 * - `authed`: `user` + `balance` are set.
 * - `error`: auth failed for a reason other than 401 (API down, 5xx). Render like guest; a stored
 *   token is KEPT so `refresh()` can recover once the API is back.
 */
export type SessionStatus = 'loading' | 'guest' | 'authed' | 'error';

export interface SessionValue {
  status: SessionStatus;
  user: SessionUser | null;
  balance: Balance | null;
  /** Last auth/refresh error (null when fine). */
  error: ApiError | null;
  /** Running inside the Telegram Mini App (initData present). */
  inTelegram: boolean;
  /** Dev login outside Telegram (`POST /auth/dev`, API needs DEV_LOGIN=1). */
  loginDev: (name?: string) => Promise<void>;
  logout: () => void;
  /** Re-fetch `/me` (user + balance), e.g. after spending or buying credits. */
  refresh: () => Promise<void>;
  /** Merge fields into `user` locally (e.g. with the result of `PATCH /me`). */
  updateUser: (patch: Partial<SessionUser>) => void;
  /** apiFetch with the session token. Throws ApiError(401) when signed out; a 401 response signs out. */
  authedFetch: <T>(path: string, options?: Omit<ApiFetchOptions, 'token'>) => Promise<T>;
  /** Current token (for non-fetch uses like EventSource URLs). Never log it. */
  getToken: () => string | null;
}

interface MeResponse {
  user: SessionUser;
  balance: Balance;
}
interface AuthResponse extends MeResponse {
  token: string;
}

export const TOKEN_KEY = 'promtis.token';

const noop = async () => {};
const SessionContext = createContext<SessionValue>({
  status: 'loading',
  user: null,
  balance: null,
  error: null,
  inTelegram: false,
  loginDev: noop,
  logout: () => {},
  refresh: noop,
  updateUser: () => {},
  authedFetch: () => Promise.reject(new ApiError(401, 'unauthenticated', 'No session')),
  getToken: () => null,
});

export function useSession(): SessionValue {
  return useContext(SessionContext);
}

/** Inside Telegram the token lives for the webview session; in a browser it survives reloads/tabs. */
function storage(inTelegram: boolean): Storage | null {
  try {
    return inTelegram ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

interface State {
  status: SessionStatus;
  user: SessionUser | null;
  balance: Balance | null;
  error: ApiError | null;
}

const asApiError = (err: unknown) =>
  err instanceof ApiError ? err : new ApiError(0, 'network', err instanceof Error ? err.message : 'error');

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>({ status: 'loading', user: null, balance: null, error: null });
  const [inTelegram, setInTelegram] = useState(false);
  const started = useRef(false);
  const inTelegramRef = useRef(false);
  // Token is held in memory and mirrored to storage; never logged.
  const token = useRef<string | null>(null);

  const setToken = useCallback((value: string | null) => {
    token.current = value;
    const s = storage(inTelegramRef.current);
    try {
      if (value) s?.setItem(TOKEN_KEY, value);
      else s?.removeItem(TOKEN_KEY);
    } catch {
      // storage unavailable: token stays in memory only
    }
  }, []);

  const signOut = useCallback(
    (error: ApiError | null = null) => {
      setToken(null);
      setState({ status: 'guest', user: null, balance: null, error });
    },
    [setToken],
  );

  const applyAuth = useCallback(
    (auth: AuthResponse) => {
      setToken(auth.token);
      setState({ status: 'authed', user: auth.user, balance: auth.balance, error: null });
    },
    [setToken],
  );

  const loadMe = useCallback(async (): Promise<'ok' | 'unauthorized' | 'failed'> => {
    try {
      const me = await apiFetch<MeResponse>('/me', { token: token.current });
      setState({ status: 'authed', user: me.user, balance: me.balance, error: null });
      return 'ok';
    } catch (err) {
      const e = asApiError(err);
      if (e.isUnauthorized) return 'unauthorized';
      setState((s) => ({ ...s, status: s.status === 'authed' ? 'authed' : 'error', error: e }));
      return 'failed';
    }
  }, []);

  useEffect(() => {
    // Guard against React StrictMode double-invoking effects: auth runs once per page load.
    if (started.current) return;
    started.current = true;

    const webApp = getTelegramWebApp();
    const initData = webApp?.initData ?? '';
    const tg = initData !== '';
    inTelegramRef.current = tg;
    setInTelegram(tg);
    if (tg && webApp) initTelegramChrome(webApp);

    async function run() {
      try {
        token.current = storage(tg)?.getItem(TOKEN_KEY) ?? null;
      } catch {
        token.current = null;
      }
      if (token.current) {
        const result = await loadMe();
        if (result !== 'unauthorized') return; // ok, or API down: keep the token for a later refresh()
        setToken(null); // only a 401 invalidates the stored token
      }
      if (!tg) {
        setState({ status: 'guest', user: null, balance: null, error: null });
        return;
      }
      try {
        applyAuth(await apiFetch<AuthResponse>('/auth/telegram', { method: 'POST', body: { initData } }));
      } catch (err) {
        setState({ status: 'error', user: null, balance: null, error: asApiError(err) });
      }
    }
    void run();
  }, [applyAuth, loadMe, setToken]);

  const loginDev = useCallback(
    async (name?: string) => {
      setState((s) => ({ ...s, status: 'loading', error: null }));
      try {
        applyAuth(await apiFetch<AuthResponse>('/auth/dev', { method: 'POST', body: name ? { name } : {} }));
      } catch (err) {
        setState({ status: 'guest', user: null, balance: null, error: asApiError(err) });
        throw err;
      }
    },
    [applyAuth],
  );

  const refresh = useCallback(async () => {
    if (!token.current) return;
    if ((await loadMe()) === 'unauthorized') signOut();
  }, [loadMe, signOut]);

  const authedFetch = useCallback(
    async <T,>(path: string, options: Omit<ApiFetchOptions, 'token'> = {}): Promise<T> => {
      if (!token.current) throw new ApiError(401, 'unauthenticated', 'No session');
      try {
        return await apiFetch<T>(path, { ...options, token: token.current });
      } catch (err) {
        if (err instanceof ApiError && err.isUnauthorized) signOut(err);
        throw err;
      }
    },
    [signOut],
  );

  const updateUser = useCallback((patch: Partial<SessionUser>) => {
    setState((s) => (s.user ? { ...s, user: { ...s.user, ...patch } } : s));
  }, []);

  const value = useMemo<SessionValue>(
    () => ({
      ...state,
      inTelegram,
      loginDev,
      logout: () => signOut(),
      refresh,
      updateUser,
      authedFetch,
      getToken: () => token.current,
    }),
    [state, inTelegram, loginDev, signOut, refresh, updateUser, authedFetch],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}
