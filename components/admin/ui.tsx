'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import { STATUS_LIST } from '@/lib/validations';

export function Spinner({ className }: { className?: string }) {
  return (
    <svg
      className={cn('h-4 w-4 animate-spin', className)}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
      <path
        className="opacity-80"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

type ButtonVariant = 'primary' | 'outline' | 'ghost' | 'danger' | 'soft';
type ButtonSize = 'sm' | 'md' | 'lg';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-600 hover:bg-brand-700 active:bg-brand-800 text-white shadow-md shadow-brand-600/25 focus-visible:ring-brand-500',
  outline:
    'border border-neg-ink/10 bg-white text-neg-ink-secondary hover:bg-neg-surface-alt hover:text-neg-ink focus-visible:ring-brand-500',
  ghost: 'text-neg-ink-secondary hover:bg-neg-tint-2 hover:text-neg-ink focus-visible:ring-neg-primary-light',
  danger:
    'border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 focus-visible:ring-red-400',
  soft: 'bg-brand-50 text-brand-700 hover:bg-brand-100 focus-visible:ring-brand-500',
};

const BUTTON_SIZES: Record<ButtonSize, string> = {
  sm: 'px-3 py-2 text-xs rounded-lg gap-1.5',
  md: 'px-4 py-2.5 text-xs sm:text-sm rounded-xl gap-2',
  lg: 'px-5 py-3 text-sm rounded-xl gap-2',
};

export interface AdminButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export function AdminButton({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: AdminButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={cn(
        'inline-flex items-center justify-center font-semibold transition duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60',
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        className
      )}
      {...props}
    >
      {isLoading ? <Spinner /> : leftIcon}
      {children}
      {!isLoading && rightIcon}
    </button>
  );
}

const FIELD_BASE =
  'block w-full rounded-xl border border-neg-ink/10 bg-neg-surface-alt/70 text-sm text-neg-ink placeholder:text-neg-ink-muted/70 transition focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/20 disabled:cursor-not-allowed disabled:bg-neg-tint-2 disabled:text-neg-ink-muted';

export interface AdminInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
}

export function AdminInput({
  label,
  error,
  hint,
  leftIcon,
  className,
  id,
  ...props
}: AdminInputProps) {
  const inputId = id || props.name;
  return (
    <div>
      {label ? (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neg-ink-secondary"
        >
          {label}
        </label>
      ) : null}
      <div className="relative">
        {leftIcon ? (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-neg-ink-muted/70">
            {leftIcon}
          </span>
        ) : null}
        <input
          id={inputId}
          className={cn(
            FIELD_BASE,
            'py-2.5',
            leftIcon ? 'pl-10 pr-3.5' : 'px-3.5',
            error && 'border-red-300 focus:border-red-500 focus:ring-red-500/20',
            className
          )}
          {...props}
        />
      </div>
      {error ? <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p> : null}
      {hint && !error ? <p className="mt-1.5 text-xs text-neg-ink-muted/70">{hint}</p> : null}
    </div>
  );
}

export interface AdminTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function AdminTextarea({
  label,
  error,
  hint,
  className,
  id,
  ...props
}: AdminTextareaProps) {
  const inputId = id || props.name;
  return (
    <div>
      {label ? (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neg-ink-secondary"
        >
          {label}
        </label>
      ) : null}
      <textarea
        id={inputId}
        className={cn(
          FIELD_BASE,
          'px-3.5 py-2.5 leading-relaxed',
          error && 'border-red-300 focus:border-red-500 focus:ring-red-500/20',
          className
        )}
        {...props}
      />
      {error ? <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p> : null}
      {hint && !error ? <p className="mt-1.5 text-xs text-neg-ink-muted/70">{hint}</p> : null}
    </div>
  );
}

export interface AdminSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export function AdminSelect({ label, error, className, id, children, ...props }: AdminSelectProps) {
  const inputId = id || props.name;
  return (
    <div>
      {label ? (
        <label
          htmlFor={inputId}
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-neg-ink-secondary"
        >
          {label}
        </label>
      ) : null}
      <select
        id={inputId}
        className={cn(
          FIELD_BASE,
          'px-3.5 py-2.5',
          error && 'border-red-300 focus:border-red-500 focus:ring-red-500/20',
          className
        )}
        {...props}
      >
        {children}
      </select>
      {error ? <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p> : null}
    </div>
  );
}

export function AdminCard({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'rounded-2xl border border-neg-ink/10 bg-white shadow-sm',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        {eyebrow ? (
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
            {eyebrow}
          </p>
        ) : null}
        <h1 className="mt-1 font-admin text-xl font-bold tracking-tight text-neg-ink sm:text-2xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-2xl text-xs text-neg-ink-muted sm:text-sm">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

const STATUS_STYLES: Record<string, string> = {
  diajukan: 'bg-amber-50 text-amber-700 border-amber-200',
  diproses: 'bg-neg-tint text-neg-primary-darker border-neg-primary/25',
  disetujui: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  selesai: 'bg-emerald-100 text-emerald-800 border-emerald-300',
  ditolak: 'bg-red-50 text-red-700 border-red-200',
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const label = STATUS_LIST.find((s) => s.id === status)?.label || status;
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold',
        STATUS_STYLES[status] || 'bg-neg-tint-2 text-neg-ink-secondary border-neg-ink/10',
        className
      )}
    >
      {label}
    </span>
  );
}

export function AdminAlert({
  type = 'error',
  children,
  className,
}: {
  type?: 'success' | 'error' | 'info';
  children: React.ReactNode;
  className?: string;
}) {
  const styles =
    type === 'success'
      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
      : type === 'info'
        ? 'bg-neg-tint border-neg-primary/25 text-neg-primary-darker'
        : 'bg-red-50 border-red-200 text-red-700';
  const Icon = type === 'success' ? CheckCircle2 : type === 'info' ? Info : AlertCircle;
  return (
    <div
      role="status"
      className={cn(
        'flex items-start gap-3 rounded-xl border p-4 text-xs font-medium sm:text-sm',
        styles,
        className
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="flex-1">{children}</div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      {icon ? (
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-neg-tint-2 text-neg-ink-muted/70">
          {icon}
        </div>
      ) : null}
      <p className="text-sm font-semibold text-neg-ink">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-xs text-neg-ink-muted">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export const inputClass = cn(FIELD_BASE, 'px-3.5 py-2.5');
