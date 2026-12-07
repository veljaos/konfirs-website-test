import * as React from 'react';
import { cn } from '@/lib/cn';

export function Badge({
  className,
  tone = 'neutral',
  ...props
}: React.ComponentProps<'span'> & {
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'danger';
}) {
  const tones = {
    neutral: 'border-border-strong bg-bg-sunken text-muted',
    accent: 'border-accent bg-accent-soft text-fg',
    success: 'border-success bg-success-soft text-fg',
    warning: 'border-warning bg-warning-soft text-fg',
    danger: 'border-danger bg-danger-soft text-fg',
  } as const;

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium',
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
