import * as React from 'react';
import { cn } from '@/lib/cn';
import { InView } from '@/components/motion/in-view';
import { Section, SectionHeading } from './section';

export interface StepItem {
  id?: string | number;
  title: string;
  text?: string | null;
}

/**
 * Numbered steps on a line that draws itself as the section arrives. The
 * last number takes the accent, because the last step is the one where the
 * reader has a Liro account and the work has started.
 *
 * The line is decorative and only appears where there is room for the steps
 * side by side; stacked on a phone, the numbers alone carry the order.
 */
export function StepLine({
  eyebrow,
  heading,
  intro,
  items,
  anchor,
  spacing,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  items: StepItem[];
  anchor?: string | null;
  /** Vertical rhythm, from the admin: a short section takes less. */
  spacing?: 'normal' | 'tight' | 'loose' | null;
}) {
  if (!items.length) return null;
  const columns = { 2: 'lg:grid-cols-2', 3: 'lg:grid-cols-3', 4: 'lg:grid-cols-4' }[
    Math.min(Math.max(items.length, 2), 4) as 2 | 3 | 4
  ];

  return (
    <Section anchor={anchor} spacing={spacing ?? 'normal'}>
      <SectionHeading
        eyebrow={eyebrow}
        heading={heading}
        intro={intro}
        className="mb-10 md:mb-12"
      />
      <InView
        as="ol"
        className={cn('motion-section relative m-0 grid list-none gap-6 p-0', columns)}
      >
        <span
          aria-hidden
          className="bg-border absolute top-[22px] right-6 left-6 hidden h-px lg:block"
        />
        {items.map((item, index) => (
          <li
            key={String(item.id ?? `${item.title}-${index}`)}
            className="relative flex flex-col items-start gap-3"
          >
            <span
              aria-hidden
              className={cn(
                'text-lead flex size-11 items-center justify-center rounded-pill font-semibold',
                index === items.length - 1
                  ? 'bg-accent text-accent-ink'
                  : 'bg-brand-crna text-brand-papir',
              )}
            >
              {index + 1}
            </span>
            <h3 className="text-h3 text-ink font-semibold">{item.title}</h3>
            {item.text ? <p className="text-body text-ink-body">{item.text}</p> : null}
          </li>
        ))}
      </InView>
    </Section>
  );
}
