import type { ReactNode } from 'react';

export type BadgeTone = 'neutral' | 'amethyst' | 'success' | 'warning' | 'danger' | 'info';

interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  className?: string;
}

const toneClasses: Record<BadgeTone, string> = {
  neutral: 'bg-[var(--bg-secondary)] text-[var(--text-secondary)] border-[var(--border-subtle)]',
  amethyst: 'bg-[var(--accent-soft)] text-[var(--accent-primary)] border-[var(--border-strong)]',
  success: 'bg-[var(--status-success-bg)] text-[var(--status-success-text)] border-transparent',
  warning: 'bg-[var(--status-warning-bg)] text-[var(--status-warning-text)] border-transparent',
  danger: 'bg-[var(--status-danger-bg)] text-[var(--status-danger-text)] border-transparent',
  info: 'bg-[var(--status-info-bg)] text-[var(--status-info-text)] border-transparent',
};

export function Badge({ tone = 'neutral', children, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-tight ${toneClasses[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
