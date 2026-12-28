import type { ReactNode } from 'react';
import { AnimatedNumber, Card, CopyableValue } from '@/components/ui';
import { cn } from '@/utils/cn';

export type StatTone = 'accent' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

export interface StatTileProps {
  label: string;
  value: number;
  format?: (val: number) => string;
  copyValue?: string | number;
  subtitle?: string;
  icon?: ReactNode;
  tone?: StatTone;
  className?: string;
}

const iconToneClasses: Record<StatTone, string> = {
  accent: 'bg-accent-50 text-accent-600 dark:text-accent-500',
  success: 'bg-success-bg text-success-solid',
  warning: 'bg-warning-bg text-warning-solid',
  danger: 'bg-danger-bg text-danger-solid',
  info: 'bg-info-bg text-info-solid',
  neutral: 'bg-sunken text-body',
};

export function StatTile({
  label,
  value,
  format,
  copyValue,
  subtitle,
  icon,
  tone = 'accent',
  className,
}: StatTileProps) {
  return (
    <Card className={cn('flex items-start justify-between gap-3', className)} padding="md">
      <div className="min-w-0 flex-1 space-y-1">
        <p className="truncate text-xs font-medium text-muted">{label}</p>
        <p className="text-2xl font-bold tracking-tight text-heading">
          <CopyableValue value={copyValue ?? value} label={label}>
            <AnimatedNumber value={value} format={format} />
          </CopyableValue>
        </p>
        {subtitle && <p className="truncate text-xs text-muted">{subtitle}</p>}
      </div>
      {icon && (
        <div
          className={cn(
            'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
            iconToneClasses[tone]
          )}
        >
          {icon}
        </div>
      )}
    </Card>
  );
}
