'use client';

import {
  useId,
  useState,
  type ChangeEvent,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cn } from './cn';
import { Icon } from './Icon';

/*
 * Form controls per DESIGN.md: 52px inputs, 14px radius, white fill, 1px linen border,
 * 1.5px ink border on focus, 15px ink text, muted placeholder.
 */

const BOX =
  'w-full bg-surface-container-lowest border border-line rounded-[14px] font-body-default text-body-default text-on-secondary-fixed placeholder:text-muted outline-none transition-[border-color,box-shadow] focus:border-on-secondary-fixed focus:shadow-[0_0_0_0.5px_#1F1B16] disabled:opacity-60';

interface FieldShellProps {
  id: string;
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  counter?: ReactNode;
  children: ReactNode;
  className?: string;
}

function FieldShell({ id, label, hint, error, counter, children, className }: FieldShellProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={id} className="font-small-bold text-small-bold text-on-secondary-fixed">
          {label}
        </label>
      )}
      {children}
      {(hint || error || counter !== undefined) && (
        <div className="flex items-start justify-between gap-2">
          <p id={`${id}-msg`} className={cn('font-caption text-caption', error ? 'text-error' : 'text-secondary')}>
            {error ?? hint}
          </p>
          {counter !== undefined && (
            <span className="font-code-label text-code-label text-on-surface-variant/60 shrink-0" data-testid="counter">
              {counter}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export type TextFieldProps = {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Material Symbols name shown inside the field on the left (e.g. `search`). */
  icon?: string;
  /** Shows "n/maxLength" under the field (needs maxLength). */
  showCount?: boolean;
  className?: string;
  inputClassName?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'className'>;

export function TextField({
  label,
  hint,
  error,
  icon,
  showCount,
  className,
  inputClassName,
  id,
  maxLength,
  value,
  defaultValue,
  onChange,
  ...rest
}: TextFieldProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const [length, setLength] = useState(String(value ?? defaultValue ?? '').length);
  const shown = value !== undefined ? String(value).length : length;
  return (
    <FieldShell
      id={fieldId}
      label={label}
      hint={hint}
      error={error}
      counter={showCount && maxLength ? `${shown}/${maxLength}` : undefined}
      className={className}
    >
      <div className="relative">
        {icon && (
          <Icon
            name={icon}
            className="text-secondary text-[22px] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
          />
        )}
        <input
          id={fieldId}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          aria-invalid={error ? true : undefined}
          aria-describedby={hint || error ? `${fieldId}-msg` : undefined}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setLength(e.target.value.length);
            onChange?.(e);
          }}
          className={cn(BOX, 'h-[52px]', icon ? 'pl-12 pr-4' : 'px-4', !!error && 'border-error', inputClassName)}
          {...rest}
        />
      </div>
    </FieldShell>
  );
}

export type TextAreaProps = {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  /** Shows "n/maxLength" (Stitch: `0/2000` in JetBrains Mono). */
  showCount?: boolean;
  className?: string;
  textareaClassName?: string;
} & Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'>;

export function TextArea({
  label,
  hint,
  error,
  showCount,
  className,
  textareaClassName,
  id,
  maxLength,
  value,
  defaultValue,
  onChange,
  rows = 4,
  ...rest
}: TextAreaProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  const [length, setLength] = useState(String(value ?? defaultValue ?? '').length);
  const shown = value !== undefined ? String(value).length : length;
  return (
    <FieldShell
      id={fieldId}
      label={label}
      hint={hint}
      error={error}
      counter={showCount && maxLength ? `${shown}/${maxLength}` : undefined}
      className={className}
    >
      <textarea
        id={fieldId}
        rows={rows}
        maxLength={maxLength}
        value={value}
        defaultValue={defaultValue}
        aria-invalid={error ? true : undefined}
        aria-describedby={hint || error ? `${fieldId}-msg` : undefined}
        onChange={(e) => {
          setLength(e.target.value.length);
          onChange?.(e);
        }}
        className={cn(BOX, 'min-h-[112px] px-4 py-3 resize-none', !!error && 'border-error', textareaClassName)}
        {...rest}
      />
    </FieldShell>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export type SelectProps = {
  label?: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  options: SelectOption[];
  placeholder?: string;
  className?: string;
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className' | 'children'>;

/** Native select styled like Stitch "Video tili" (chevron on the right). */
export function Select({ label, hint, error, options, placeholder, className, id, ...rest }: SelectProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <FieldShell id={fieldId} label={label} hint={hint} error={error} className={className}>
      <div className="relative">
        <select
          id={fieldId}
          aria-invalid={error ? true : undefined}
          className={cn(BOX, 'h-[52px] pl-4 pr-10 appearance-none cursor-pointer', !!error && 'border-error')}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <Icon
          name="expand_more"
          className="text-[22px] text-on-secondary-fixed absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
        />
      </div>
    </FieldShell>
  );
}

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** Accessible name (also shown as a row label when `description` or `showLabel` is set). */
  label: string;
  description?: ReactNode;
  /** Render label/description to the left of the switch (settings row). */
  showLabel?: boolean;
  disabled?: boolean;
  className?: string;
}

/** Switch (Stitch sozlamalar): 44x24 track, yellow when on, white knob. role="switch". */
export function Toggle({ checked, onChange, label, description, showLabel, disabled, className }: ToggleProps) {
  const sw = (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={showLabel ? undefined : label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative inline-flex w-11 h-6 shrink-0 rounded-full transition-colors disabled:opacity-50',
        checked ? 'bg-primary-container' : 'bg-surface-container-highest',
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-[2px] left-[2px] h-5 w-5 rounded-full bg-white border shadow-sm transition-transform',
          checked ? 'translate-x-5 border-white' : 'border-gray-300',
        )}
      />
    </button>
  );
  if (!showLabel) return <span className={className}>{sw}</span>;
  return (
    <label className={cn('flex items-center justify-between gap-3 cursor-pointer', className)}>
      <span className="flex flex-col">
        <span className="font-body-medium text-body-medium text-on-surface">{label}</span>
        {description && <span className="font-small text-small text-on-surface-variant">{description}</span>}
      </span>
      {sw}
    </label>
  );
}
