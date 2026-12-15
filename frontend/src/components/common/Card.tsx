import type { HTMLAttributes, ReactNode } from 'react';

export type CardVariant = 'default' | 'elevated' | 'glass';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: ReactNode;
}

const variantMap: Record<CardVariant, string> = {
  default: 'surface-card',
  elevated: 'surface-elevated',
  glass: 'surface-glass',
};

const paddingMap = {
  none: '',
  sm: 'p-4',
  md: 'p-5 sm:p-6',
  lg: 'p-6 sm:p-8',
};

export function Card({
  variant = 'default',
  padding = 'md',
  className = '',
  children,
  ...props
}: CardProps) {
  return (
    <div className={`rounded-xl ${variantMap[variant]} ${paddingMap[padding]} ${className}`} {...props}>
      {children}
    </div>
  );
}
