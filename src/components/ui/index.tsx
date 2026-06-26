import React from 'react';
import { cn } from '@/lib/utils';

// ─── Button ────────────────────────────────────────────────
type BtnVariant = 'primary' | 'brass' | 'ghost';
type BtnSize    = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant;
  size?:    BtnSize;
  loading?: boolean;
  icon?:    React.ReactNode;
}

export function Button({
  variant = 'ghost', size = 'md', loading, icon, children, className, disabled, ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cn(
        'btn',
        variant === 'primary' && 'btn-primary',
        variant === 'brass'   && 'btn-brass',
        variant === 'ghost'   && 'btn-ghost',
        size === 'sm' && 'btn-sm',
        size === 'lg' && 'btn-lg',
        className,
      )}
    >
      {loading ? <Spinner size={14} /> : icon}
      {children}
    </button>
  );
}

// ─── Spinner ───────────────────────────────────────────────
export function Spinner({ size = 20, className }: { size?: number; className?: string }) {
  return (
    <svg
      className={cn('animate-spin text-current', className)}
      style={{ width: size, height: size }}
      viewBox="0 0 24 24" fill="none"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

// ─── Status badge ─────────────────────────────────────────
type StatusVariant = 'ok' | 'warn' | 'danger' | 'info' | 'neutral';

export function StatusBadge({ variant = 'ok', children }: { variant?: StatusVariant; children: React.ReactNode }) {
  return (
    <span className={cn(
      'status-badge',
      variant === 'ok'      && 'status-ok',
      variant === 'warn'    && 'status-warn',
      variant === 'danger'  && 'status-danger',
      variant === 'info'    && 'status-info',
      variant === 'neutral' && 'bg-line-2 text-ink-700',
    )}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}

// ─── Chip ──────────────────────────────────────────────────
export function Chip({ children, variant = 'default', className }: {
  children: React.ReactNode;
  variant?: 'default' | 'brass' | 'ink';
  className?: string;
}) {
  return (
    <span className={cn(
      'chip',
      variant === 'brass' && 'chip-brass',
      variant === 'ink'   && 'chip-ink',
      className,
    )}>
      {children}
    </span>
  );
}

// ─── VerifiedBadge ────────────────────────────────────────
export function VerifiedBadge() {
  return (
    <span className="badge-verify">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
           className="w-3 h-3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
      Verified
    </span>
  );
}

// ─── Empty state ───────────────────────────────────────────
export function Empty({
  icon, title, description, action,
}: {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="text-center py-16 px-4 text-ink-500">
      {icon && (
        <div className="w-14 h-14 rounded-2xl bg-green-50 text-green-600 grid place-items-center mx-auto mb-4">
          {icon}
        </div>
      )}
      <h3 className="text-lg font-bold text-ink-900 mb-1.5">{title}</h3>
      {description && <p className="text-sm">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ─── Card ──────────────────────────────────────────────────
export function Card({ children, className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('card', className)} {...props}>{children}</div>;
}

// ─── KPI card ─────────────────────────────────────────────
export function KpiCard({
  icon, value, label, delta, color = 'text-green-700',
}: {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  delta?: number;
  color?: string;
}) {
  return (
    <div className="card p-5 relative overflow-hidden">
      <div className={cn('w-9 h-9 rounded-[10px] grid place-items-center mb-3', `bg-green-50`, color)}>
        {icon}
      </div>
      {delta !== undefined && (
        <div className={cn('absolute top-4 right-4 text-xs font-bold flex items-center gap-0.5',
          delta >= 0 ? 'text-green-700' : 'text-red-500')}>
          {delta >= 0 ? '↑' : '↓'}{Math.abs(delta)}%
        </div>
      )}
      <div className="text-[30px] font-bold tracking-tight leading-none">{value}</div>
      <div className="text-[13px] text-ink-500 mt-1.5 font-medium">{label}</div>
    </div>
  );
}

// ─── Page header ──────────────────────────────────────────
export function PageHeader({
  title, subtitle, breadcrumb, actions,
}: {
  title: string;
  subtitle?: string;
  breadcrumb?: { label: string; href?: string }[];
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex justify-between items-end gap-4 flex-wrap mb-6">
      <div>
        {breadcrumb && (
          <nav className="flex items-center gap-2 text-[13px] text-ink-500 mb-2">
            {breadcrumb.map((b, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span className="text-ink-300">›</span>}
                {b.href
                  ? <a href={b.href} className="hover:text-green-700">{b.label}</a>
                  : <span>{b.label}</span>}
              </React.Fragment>
            ))}
          </nav>
        )}
        <h1 className="text-[28px] font-bold tracking-[-0.025em] text-ink-900">{title}</h1>
        {subtitle && <p className="text-[15px] text-ink-500 mt-1">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2.5 flex-wrap">{actions}</div>}
    </div>
  );
}
