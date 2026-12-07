import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * A plain select, styled like the inputs beside it. The browser's own control
 * is kept on purpose: it is the one a phone renders as a native picker, and
 * no custom listbox we could write would be better at that.
 */
export const Select = React.forwardRef<HTMLSelectElement, React.ComponentProps<'select'>>(
  function Select({ className, ...props }, ref) {
    return (
      <select
        ref={ref}
        className={cn(
          'min-h-11 w-full rounded-[var(--radius-sm)] border border-border-strong bg-bg-raised px-3',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
          className,
        )}
        {...props}
      />
    );
  },
);
