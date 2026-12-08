import * as React from 'react';
import { cn } from '@/lib/cn';

export const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  function Input({ className, type = 'text', ...props }, ref) {
    return (
      <input
        ref={ref}
        type={type}
        className={cn(
          'min-h-11 w-full rounded-[var(--radius-sm)] border border-border-control bg-surface px-3 py-2 text-base text-ink',
          'placeholder:text-ink-muted',
          'aria-[invalid=true]:border-danger',
          'disabled:cursor-not-allowed disabled:bg-surface-sunken disabled:opacity-70',
          className,
        )}
        {...props}
      />
    );
  },
);

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
  function Textarea({ className, rows = 4, ...props }, ref) {
    return (
      <textarea
        ref={ref}
        rows={rows}
        className={cn(
          'w-full rounded-[var(--radius-sm)] border border-border-control bg-surface px-3 py-2 text-base text-ink',
          'placeholder:text-ink-muted aria-[invalid=true]:border-danger',
          className,
        )}
        {...props}
      />
    );
  },
);
