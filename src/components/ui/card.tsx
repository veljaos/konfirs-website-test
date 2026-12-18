import * as React from 'react';
import { cn } from '@/lib/cn';

/**
 * A panel that groups one idea: a step, a module, a promise. White on Magla,
 * `surface` on black, radius 16 or 20, padding 24 or 32.
 *
 * Depth, in three steps and no more. Every card has a hairline ring and a
 * soft shadow, so it reads as a thing on a surface rather than as a line
 * drawn around some text, which is what a flat border is and what all but
 * disappears on the dark hosts. A card that is clickable also lifts on
 * hover and when something inside it takes focus, so the keyboard sees what
 * the mouse sees. `raised` is for the one card a screen is about: the
 * recommended package, the summary at the checkout.
 *
 * The values are tokens, written out in docs/DESIGN-SYSTEM-PROPOSALS.md.
 */
export function Card({
  as: Component = 'div',
  padding = 'md',
  size = 'md',
  raised = false,
  interactive = false,
  className,
  children,
  ...rest
}: {
  as?: React.ElementType;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  size?: 'md' | 'lg';
  /** The one card a screen is about: more ring, more shadow. */
  raised?: boolean;
  /** A card that is a link or holds one: it lifts on hover and on focus. */
  interactive?: boolean;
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
        raised ? 'depth-raised' : 'depth-rest',
        interactive &&
          'depth-hover hover:bg-surface-raised transition-[box-shadow,background-color]',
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
