'use client';

import * as React from 'react';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * The questions and answers, with room to read them.
 *
 * It used to be cramped: four pixels of padding per row, a hairline between
 * them and the question set at the size of the body text, so a page of
 * questions read as a wall. Now a row is about twenty pixels of padding, the
 * question is the size of a small heading, an open row is marked by its own
 * ground as well as by the chevron, and the whole row is the hit area.
 */
export const Accordion = AccordionPrimitive.Root;

export const AccordionItem = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>
>(function AccordionItem({ className, ...props }, ref) {
  return (
    <AccordionPrimitive.Item
      ref={ref}
      className={cn(
        'border-border border-b',
        // The open row is marked by more than a rotated chevron: a tinted
        // ground, so it reads at a glance which one is open.
        'data-[state=open]:bg-surface-sunken/60',
        className,
      )}
      {...props}
    />
  );
});

export const AccordionTrigger = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>
>(function AccordionTrigger({ className, children, ...props }, ref) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        ref={ref}
        className={cn(
          'flex min-h-14 flex-1 items-center justify-between gap-4 px-4 py-5 text-start',
          'text-ink text-xl font-medium [line-height:var(--leading-h3)]',
          'transition-colors duration-[var(--duration-touch)] hover:text-accent-text',
          'focus-visible:outline-accent focus-visible:outline-2 focus-visible:-outline-offset-2',
          '[&[data-state=open]>svg]:rotate-180',
          className,
        )}
        {...props}
      >
        {children}
        <ChevronDown
          className="shrink-0 text-ink-body transition-transform duration-[var(--duration-touch)]"
          aria-hidden
        />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
});

export const AccordionContent = React.forwardRef<
  React.ComponentRef<typeof AccordionPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>
>(function AccordionContent({ className, children, ...props }, ref) {
  return (
    <AccordionPrimitive.Content ref={ref} className="overflow-hidden" {...props}>
      <div
        className={cn(
          'measure text-ink-body px-4 pb-5 text-base [line-height:var(--leading-body)]',
          className,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Content>
  );
});
