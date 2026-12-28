import React from 'react';
import { cn } from '@/utils/cn';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  glass?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const paddingMap = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, interactive = false, glass = false, padding = 'md', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'rounded-2xl border border-border-default shadow-card transition-all duration-200',
          glass ? 'bg-[var(--bg-glass)] backdrop-blur-md' : 'bg-elevated',
          interactive && 'cursor-pointer hover:shadow-card-hover hover:border-border-strong',
          paddingMap[padding],
          className
        )}
        {...props}
      />
    );
  }
);
Card.displayName = 'Card';
