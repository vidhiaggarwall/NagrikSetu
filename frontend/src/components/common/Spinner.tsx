import { Loader2 } from 'lucide-react';

interface SpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeMap = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-9 w-9',
};

export function Spinner({ label = 'Loading...', size = 'md' }: SpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-6 text-[var(--text-secondary)]" role="status">
      <Loader2 className={`${sizeMap[size]} animate-spin text-[var(--accent-primary)]`} aria-hidden="true" />
      {label && <span className="text-xs font-medium">{label}</span>}
    </div>
  );
}
