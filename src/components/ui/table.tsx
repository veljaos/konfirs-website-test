import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * Tables carry numbers, so they are tabular by default and scroll on a phone.
 * A caption is offered rather than required, but a table of figures without
 * one reads badly aloud, so pass it wherever the table is not already under a
 * heading that says the same thing.
 */
export function Table({
  className,
  caption,
  children,
  ...props
}: React.ComponentProps<'table'> & { caption?: string }) {
  return (
    // The wrapper takes focus: a table wider than a phone can only be
    // scrolled sideways with a mouse or a finger unless something inside the
    // scrolling box can be reached from the keyboard.
    <div className="w-full overflow-x-auto" tabIndex={0}>
      <table className={cn('w-full border-collapse text-sm tabular', className)} {...props}>
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        {children}
      </table>
    </div>
  );
}

export function THead({ className, ...props }: React.ComponentProps<'thead'>) {
  return <thead className={cn('border-b border-border-control', className)} {...props} />;
}

export function TBody(props: React.ComponentProps<'tbody'>) {
  return <tbody {...props} />;
}

export function TR({ className, ...props }: React.ComponentProps<'tr'>) {
  return <tr className={cn('border-b border-border last:border-0', className)} {...props} />;
}

export function TH({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      scope="col"
      className={cn(
        'px-3 py-3 text-start text-xs font-semibold uppercase tracking-wide text-ink-body',
        className,
      )}
      {...props}
    />
  );
}

export function TD({ className, ...props }: React.ComponentProps<'td'>) {
  return <td className={cn('px-3 py-3 align-top', className)} {...props} />;
}
