'use client';

import { useToast } from '../ui';
import { ApiError } from '../../lib/api';
import { S } from './strings';

/** Runs a mutation: toast the result (success text or error), then `after()` (refetch). Returns ok. */
export function useDo() {
  const toast = useToast();
  return async (fn: () => Promise<unknown>, okText: string | ((r: unknown) => string) = S.done, after?: () => unknown): Promise<boolean> => {
    try {
      const r = await fn();
      toast.success(typeof okText === 'function' ? okText(r) : okText);
      await after?.();
      return true;
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : S.failed);
      return false;
    }
  };
}
