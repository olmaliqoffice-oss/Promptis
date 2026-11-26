'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, apiFetch } from './api';
import { useSession } from './session';

/*
 * Minimal SWR-style data hook (no dependency): cached per path, stale-while-revalidate, abort on
 * unmount/path change, `mutate` for optimistic updates. SWR was not added: ~80 lines cover what the
 * screens need (one GET per screen + reload after a mutation); swap it in later if we need
 * focus-revalidation, pagination helpers or dedup across many components.
 */

export interface UseApiOptions {
  /**
   * `'auto'` (default): send the session token when there is one, otherwise call anonymously.
   * `true`: wait for a session; stays idle for guests. `false`: never send the token.
   */
  auth?: 'auto' | boolean;
}

export interface UseApiResult<T> {
  data: T | undefined;
  error: ApiError | null;
  /** True while there is no data yet and a request is in flight. */
  loading: boolean;
  /** True while any request (including background revalidation) is in flight. */
  validating: boolean;
  /** Re-fetch now. */
  reload: () => Promise<void>;
  /** Replace cached data locally (optimistic update). Pass `revalidate` to re-fetch afterwards. */
  mutate: (next: T | ((prev: T | undefined) => T), revalidate?: boolean) => void;
}

const cache = new Map<string, unknown>();

/** Clears cached responses (all, or those whose key starts with `prefix`). Call after sign-out. */
export function clearApiCache(prefix?: string) {
  for (const key of [...cache.keys()]) if (!prefix || key.includes(`|${prefix}`)) cache.delete(key);
}

/** `const { data, loading, error } = useApi<Prompt[]>('/prompts?tab=free')`. Pass `null` to skip. */
export function useApi<T>(path: string | null, options: UseApiOptions = {}): UseApiResult<T> {
  const { auth = 'auto' } = options;
  const session = useSession();
  const sessionReady = session.status !== 'loading';
  const token = session.status === 'authed' ? session.getToken() : null;
  const sendToken = auth === false ? null : token;
  const blocked = !path || !sessionReady || (auth === true && !token);
  const key = blocked ? null : `${sendToken ? 'u' : 'anon'}|${path}`;

  const [data, setData] = useState<T | undefined>(() => (key ? (cache.get(key) as T | undefined) : undefined));
  const [error, setError] = useState<ApiError | null>(null);
  const [validating, setValidating] = useState(!blocked);
  const controller = useRef<AbortController | null>(null);
  const keyRef = useRef(key);
  keyRef.current = key;

  const run = useCallback(async () => {
    if (!key || !path) return;
    controller.current?.abort();
    const c = new AbortController();
    controller.current = c;
    setValidating(true);
    try {
      const result = await apiFetch<T>(path, { token: sendToken, signal: c.signal });
      if (c.signal.aborted || keyRef.current !== key) return;
      cache.set(key, result);
      setData(result);
      setError(null);
    } catch (err) {
      if (c.signal.aborted) return;
      if (err instanceof ApiError && err.isUnauthorized && sendToken) void session.refresh();
      setError(err instanceof ApiError ? err : new ApiError(0, 'network', String(err)));
    } finally {
      if (!c.signal.aborted) setValidating(false);
    }
    // deps: `key` captures path + token; session.refresh is stable.
  }, [key]);

  useEffect(() => {
    if (!key) {
      setValidating(false);
      return;
    }
    setData(cache.get(key) as T | undefined);
    setError(null);
    void run();
    return () => controller.current?.abort();
  }, [key, run]);

  const mutate = useCallback(
    (next: T | ((prev: T | undefined) => T), revalidate = false) => {
      setData((prev) => {
        const value = typeof next === 'function' ? (next as (p: T | undefined) => T)(prev) : next;
        if (keyRef.current) cache.set(keyRef.current, value);
        return value;
      });
      if (revalidate) void run();
    },
    [run],
  );

  return {
    data,
    error,
    loading: data === undefined && (validating || (!sessionReady && !!path)),
    validating,
    reload: run,
    mutate,
  };
}
