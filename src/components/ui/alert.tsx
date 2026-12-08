import * as React from 'react';
import { AlertTriangle, CheckCircle2, Info, XCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

const TONES = {
  info: { className: 'border-border-control bg-surface-sunken text-ink', Icon: Info },
  success: { className: 'border-success bg-success-soft text-ink', Icon: CheckCircle2 },
  warning: { className: 'border-warning bg-warning-soft text-ink', Icon: AlertTriangle },
  danger: { className: 'border-danger bg-danger-soft text-ink', Icon: XCircle },
} as const;

export type AlertTone = keyof typeof TONES;

/**
 * An alert says what it is in words as well as in colour: the heading carries
 * the meaning, so the message still reads without the hue.
 */
export function Alert({
  tone = 'info',
  title,
  children,
  className,
  role = 'status',
}: {
  tone?: AlertTone;
  title?: string;
  children?: React.ReactNode;
  className?: string;
  role?: 'status' | 'alert';
}) {
  const { className: toneClass, Icon } = TONES[tone];
  return (
    <div
      role={role}
      className={cn('flex gap-3 rounded-[var(--radius)] border p-4', toneClass, className)}
    >
      <Icon className="mt-0.5 size-5 shrink-0" aria-hidden />
      <div className="min-w-0">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children ? (
          <div className="text-sm text-ink-body [&>*:last-child]:mb-0">{children}</div>
        ) : null}
      </div>
    </div>
  );
}
