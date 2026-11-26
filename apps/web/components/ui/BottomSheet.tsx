'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useT } from '../../lib/i18n';
import { cn } from './cn';
import { IconButton } from './Button';

export interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  /** Accessible name when there is no visible title. */
  ariaLabel?: string;
  /** Sticky area under the content (CTA buttons). */
  footer?: ReactNode;
  /** Show the X button in the title row (default true when there is a title). */
  showClose?: boolean;
  /** Defaults to the localized "Yopish". */
  closeLabel?: string;
  children: ReactNode;
  className?: string;
}

const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,[tabindex]:not([tabindex="-1"])';

/**
 * Modal bottom sheet (Stitch filtrlar): ink/50 blurred backdrop, 28px top radius, drag handle.
 * Closes on backdrop click, Escape, X, or dragging the handle down > 80px. Traps focus, locks body
 * scroll, restores focus on close. Rendered in a portal, constrained to the app column width.
 */
export function BottomSheet({
  open,
  onClose,
  title,
  ariaLabel,
  footer,
  showClose,
  closeLabel,
  children,
  className,
}: BottomSheetProps) {
  const t = useT();
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [drag, setDrag] = useState(0);
  const dragStart = useRef<number | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const first = panel.current?.querySelector<HTMLElement>(FOCUSABLE);
    (first ?? panel.current)?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !panel.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const firstEl = items[0]!;
      const lastEl = items[items.length - 1]!;
      if (e.shiftKey && document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    }
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open]);

  if (!open || !mounted) return null;

  const close = showClose ?? Boolean(title);

  return createPortal(
    <div className="fixed inset-0 z-[60] flex justify-center">
      <div
        className="absolute inset-0 bg-[#1F1B16]/50 backdrop-blur-[3px] animate-fade-in"
        data-testid="sheet-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />
      <div className="relative w-full max-w-app flex flex-col justify-end pointer-events-none">
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-label={title ? undefined : ariaLabel}
          tabIndex={-1}
          style={drag ? { transform: `translateY(${drag}px)` } : undefined}
          className={cn(
            'pointer-events-auto w-full bg-surface rounded-t-[28px] shadow-2xl flex flex-col max-h-[86vh] overflow-hidden outline-none animate-sheet-up',
            className,
          )}
        >
          <div
            className="w-full flex justify-center pt-3 pb-1 cursor-grab touch-none"
            data-testid="sheet-handle"
            onPointerDown={(e) => {
              dragStart.current = e.clientY;
              e.currentTarget.setPointerCapture?.(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (dragStart.current !== null) setDrag(Math.max(0, e.clientY - dragStart.current));
            }}
            onPointerUp={() => {
              const moved = drag;
              dragStart.current = null;
              setDrag(0);
              if (moved > 80) onClose();
            }}
          >
            <div className="w-10 h-1.5 rounded-full bg-outline-variant/70" />
          </div>
          {(title || close) && (
            <div className="flex items-center justify-between px-margin pt-1 pb-2 gap-2">
              {title ? (
                <h2 id={titleId} className="font-title-md text-title-md text-on-surface">
                  {title}
                </h2>
              ) : (
                <span />
              )}
              {close && <IconButton icon="close" label={closeLabel ?? t('common.close')} onClick={onClose} className="-mr-2" />}
            </div>
          )}
          <div className="flex-1 overflow-y-auto px-margin pb-4">{children}</div>
          {footer && (
            <div className="px-margin pt-3 pb-safe border-t border-line bg-surface">
              <div className="pb-2">{footer}</div>
            </div>
          )}
          {!footer && <div className="pb-safe" />}
        </div>
      </div>
    </div>,
    document.body,
  );
}
