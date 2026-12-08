import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * A panel that groups one idea: a step, a module, a promise. White on Magla,
 * `surface` on black, one pixel of border, radius 16 or 20, padding 24 or
 * 32. Only the single most important card on a screen gets the shadow.
 */
export function Card({
  as: Component = 'div',
  padding = 'md',
  size = 'md',
  raised = false,
  className,
  children,
  ...rest
}: {
  as?: React.ElementType;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  size?: 'md' | 'lg';
  raised?: boolean;
  className?: string;
  children?: React.ReactNode;
} & Omit<React.HTMLAttributes<HTMLElement>, 'className' | 'children'>) {
  return (
    <Component
      className={cn(
        'bg-surface border-border border',
        size === 'lg' ? 'rounded-xl' : 'rounded-lg',
        padding === 'sm' && 'p-5',
        padding === 'md' && 'p-6',
        padding === 'lg' && 'p-8',
        raised && 'shadow-card',
        className,
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}

/**
 * The picture area of a card: one of the six imagery elements, on the sunken
 * surface, above the text.
 */
export function CardMedia({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        'bg-surface-sunken border-border -m-6 mb-6 flex items-center justify-center overflow-hidden border-b p-5',
        className,
      )}
    >
      {children}
    </div>
  );
}

export function CardTitle({
  as: Component = 'h3',
  className,
  children,
}: {
  as?: React.ElementType;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Component className={cn('text-h3 text-ink font-semibold', className)}>{children}</Component>
  );
}

export function CardText({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <p className={cn('text-small text-ink-body mt-2', className)}>{children}</p>;
}
