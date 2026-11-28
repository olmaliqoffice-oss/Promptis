import Link from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from './cn';
import { Icon } from './Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'ink';
export type ButtonSize = 'lg' | 'md' | 'sm';

const VARIANT: Record<ButtonVariant, string> = {
  // Stitch home "To'plamni ochish": yellow fill, ink text, warm yellow shadow.
  primary:
    'bg-primary-container text-on-secondary-fixed shadow-[0_2px_6px_rgba(255,213,10,0.35)] disabled:shadow-none',
  // DESIGN.md secondary: white fill, 1px ink border.
  secondary: 'bg-surface-container-lowest text-on-secondary-fixed border border-on-secondary-fixed',
  // DESIGN.md ghost: transparent, muted text, linen tint on press.
  ghost: 'bg-transparent text-muted hover:bg-line active:bg-line',
  danger: 'bg-error text-on-error',
  // Dark button (selected-chip style): ink fill, white text.
  ink: 'bg-on-secondary-fixed text-on-primary',
};

const SIZE: Record<ButtonSize, string> = {
  lg: 'h-[52px] rounded-[16px] px-5 font-title-md text-body-medium gap-2',
  md: 'h-11 rounded-[14px] px-4 font-small-bold text-small-bold gap-1.5',
  sm: 'h-10 rounded-full px-3 font-small-bold text-small-bold gap-1',
};

interface CommonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** Stretch to the container width. */
  block?: boolean;
  /** Material Symbols names. */
  icon?: string;
  iconAfter?: string;
  loading?: boolean;
  className?: string;
  children?: ReactNode;
}

export function buttonClasses({
  variant = 'primary',
  size = 'lg',
  block,
  className,
}: Pick<CommonProps, 'variant' | 'size' | 'block' | 'className'>) {
  return cn(
    'inline-flex items-center justify-center select-none transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100',
    VARIANT[variant],
    SIZE[size],
    block && 'w-full',
    className,
  );
}

function Content({ icon, iconAfter, loading, size, children }: CommonProps) {
  const iconSize = size === 'sm' ? 16 : 20;
  return (
    <>
      {loading ? (
        <span
          className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          data-testid="button-spinner"
          aria-hidden="true"
        />
      ) : (
        icon && <Icon name={icon} size={iconSize} />
      )}
      {children && <span>{children}</span>}
      {iconAfter && !loading && <Icon name={iconAfter} size={iconSize} />}
    </>
  );
}

export type ButtonProps = CommonProps & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>;

/**
 * Stitch CTA. `primary` = sunflower yellow + ink (52px, 16px radius) — one per screen.
 * `loading` disables the button and shows a spinner (aria-busy).
 */
export function Button({
  variant,
  size = 'lg',
  block,
  icon,
  iconAfter,
  loading,
  className,
  children,
  type = 'button',
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClasses({ variant, size, block, className })}
      {...rest}
    >
      <Content icon={icon} iconAfter={iconAfter} loading={loading} size={size}>
        {children}
      </Content>
    </button>
  );
}

/** Same look as Button, rendered as a Next <Link>. */
export function ButtonLink({
  href,
  variant,
  size = 'lg',
  block,
  icon,
  iconAfter,
  className,
  children,
}: Omit<CommonProps, 'loading'> & { href: string }) {
  return (
    <Link href={href} className={buttonClasses({ variant, size, block, className })}>
      <Content icon={icon} iconAfter={iconAfter} size={size}>
        {children}
      </Content>
    </Link>
  );
}

export type IconButtonProps = {
  icon: string;
  /** Required accessible name. */
  label: string;
  /** Icon size class (Stitch headers use text-[22px]/text-[24px]). */
  iconClassName?: string;
  className?: string;
  children?: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'className'>;

/** 44px round icon button used in headers (back, share, close, bell). Children render on top (badges). */
export function IconButton({
  icon,
  label,
  className,
  iconClassName = 'text-[22px]',
  children,
  type = 'button',
  ...rest
}: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        'w-11 h-11 relative flex items-center justify-center rounded-full text-on-secondary-fixed hover:bg-surface-container active:scale-95 transition-all',
        className,
      )}
      {...rest}
    >
      <Icon name={icon} className={iconClassName} />
      {children}
    </button>
  );
}
