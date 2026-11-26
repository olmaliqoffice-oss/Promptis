'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cn } from './cn';
import { Icon } from './Icon';

export type ToastTone = 'default' | 'success' | 'error';

export interface ToastOptions {
  tone?: ToastTone;
  /** Material Symbols name; defaults per tone. */
  icon?: string;
  /** ms before auto-dismiss (default 2600). */
  duration?: number;
}

interface ToastItem extends Required<Omit<ToastOptions, 'icon'>> {
  id: number;
  message: string;
  icon?: string;
}

export interface ToastApi {
  show: (message: string, options?: ToastOptions) => void;
  success: (message: string, options?: Omit<ToastOptions, 'tone'>) => void;
  error: (message: string, options?: Omit<ToastOptions, 'tone'>) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

/** `const toast = useToast(); toast.success(t('common.copied'))`. Needs <ToastProvider> (in the layout). */
export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>');
  return ctx;
}

const TONE_ICON: Record<ToastTone, string | undefined> = {
  default: undefined,
  success: 'check_circle',
  error: 'error',
};
const TONE_ICON_CLASS: Record<ToastTone, string> = {
  default: '',
  success: 'text-[#1FBF95]',
  error: 'text-[#FF8A75]',
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    setItems((list) => list.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
  }, []);

  const show = useCallback(
    (message: string, options: ToastOptions = {}) => {
      const id = nextId.current++;
      const item: ToastItem = {
        id,
        message,
        tone: options.tone ?? 'default',
        duration: options.duration ?? 2600,
        icon: options.icon ?? TONE_ICON[options.tone ?? 'default'],
      };
      setItems((list) => [...list.slice(-2), item]);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), item.duration),
      );
    },
    [dismiss],
  );

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((t) => clearTimeout(t));
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      show,
      success: (m, o) => show(m, { ...o, tone: 'success' }),
      error: (m, o) => show(m, { ...o, tone: 'error' }),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-[70] flex justify-center pt-safe"
        aria-live="polite"
        role="status"
      >
        <div className="w-full max-w-app px-margin pt-3 flex flex-col gap-2">
          {items.map((t) => (
            <div
              key={t.id}
              data-tone={t.tone}
              onClick={() => dismiss(t.id)}
              className="pointer-events-auto flex items-center gap-2.5 rounded-[14px] bg-inverse-surface text-inverse-on-surface px-4 py-3 shadow-[0_8px_24px_rgba(31,27,22,0.15)] font-body-medium text-small-bold animate-toast-in"
            >
              {t.icon && <Icon name={t.icon} fill className={cn('text-[20px]', TONE_ICON_CLASS[t.tone])} />}
              <span className="flex-1">{t.message}</span>
            </div>
          ))}
        </div>
      </div>
    </ToastContext.Provider>
  );
}
