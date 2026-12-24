import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * The one way to ask for an action.
 *
 * Primary is the site's accent and appears once per screen. Secondary is a
 * one pixel outline: ink on a light ground, white at 40 percent on a dark
 * one. Every button is at least 48 px tall (52 in a hero), radius 8, label
 * 16 to 17 px at weight 500, and lifts two pixels under the pointer.
 *
 * The label names the outcome: "Popunite upitnik", never "Pošalji".
 */
const buttonVariants = cva(
  [
    'lift inline-flex items-center justify-center gap-2 rounded-sm font-medium sm:whitespace-nowrap',
    // On a phone a long label takes a second line rather than widen the page.
    'max-sm:py-2 max-sm:text-center',
    'disabled:pointer-events-none disabled:opacity-55',
    '[&_svg]:size-4 [&_svg]:shrink-0',
  ].join(' '),
  {
    variants: {
      variant: {
        primary: 'bg-accent text-accent-ink hover:bg-accent-hover',
        secondary: 'border border-outline bg-transparent text-ink hover:border-outline-hover',
        /** Secondary on a photograph or a gradient, where the ground is unknown. */
        onLight: 'border border-outline bg-surface text-ink hover:bg-surface',
        ghost: 'text-ink hover:bg-surface-sunken',
        link: 'text-accent-text underline underline-offset-4 hover:no-underline',
        danger: 'bg-danger text-accent-ink hover:brightness-90',
      },
      size: {
        sm: 'min-h-11 px-4 text-small',
        md: 'min-h-12 px-5 text-body',
        hero: 'min-h-13 px-6 text-body',
        icon: 'size-12',
      },
      block: { true: 'w-full', false: '' },
    },
    defaultVariants: { variant: 'primary', size: 'md', block: false },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** The arrow the design system puts after the label of a forward action. */
  arrow?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant, size, block, asChild = false, arrow = false, children, ...props },
  ref,
) {
  const Component = asChild ? Slot : 'button';
  return (
    <Component
      ref={ref}
      className={cn(buttonVariants({ variant, size, block }), className)}
      {...props}
    >
      {asChild ? (
        children
      ) : (
        <>
          {children}
          {arrow ? <ArrowRight aria-hidden strokeWidth={1.5} /> : null}
        </>
      )}
    </Component>
  );
});

export { buttonVariants };
