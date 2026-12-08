import * as React from 'react';
import { InView } from '@/components/motion/in-view';
import { Action } from './action';
import { Section, SectionHeading } from './section';
import type { LinkLike } from './types';

export interface FactorItem {
  id?: string | number;
  title: string;
  text?: string | null;
}

/**
 * The heading and the action on one side, numbered factors on the other.
 * The numbers are typographic, not decoration: they are what makes a list
 * of three reasons read as a method rather than as a sales page.
 */
export function FactorList({
  eyebrow,
  heading,
  intro,
  cta,
  listHeading,
  items,
  anchor,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  cta?: LinkLike | null;
  listHeading?: string | null;
  items: FactorItem[];
  anchor?: string | null;
}) {
  if (!items.length) return null;
  return (
    <Section anchor={anchor} tone="surface">
      <div className="flex flex-wrap items-start gap-10 md:gap-14">
        <div className="flex min-w-0 flex-[1_1_380px] flex-col items-start gap-5">
          <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />
          <Action cta={cta} size="hero" />
        </div>
        <InView className="motion-section flex min-w-0 flex-[1_1_480px] flex-col gap-3">
          {listHeading ? (
            <span className="text-small text-ink-muted font-semibold">{listHeading}</span>
          ) : null}
          {items.map((item, index) => (
            <div
              key={String(item.id ?? `${item.title}-${index}`)}
              className="bg-surface-sunken rounded-lg flex items-start gap-5 px-6 py-5"
            >
              <span
                aria-hidden
                className="text-28 text-accent-text min-w-10 font-medium [font-variant-numeric:tabular-nums]"
              >
                {String(index + 1).padStart(2, '0')}
              </span>
              <div className="flex flex-col gap-1">
                <h3 className="text-lead text-ink font-semibold">{item.title}</h3>
                {item.text ? <p className="text-small text-ink-body">{item.text}</p> : null}
              </div>
            </div>
          ))}
        </InView>
      </div>
    </Section>
  );
}
