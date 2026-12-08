import * as React from 'react';
import { cn } from '@/lib/cn';
import { InView } from '@/components/motion/in-view';
import { Card } from '@/components/ui/card';
import { Action } from './action';
import { Section, SectionHeading, SectionNote } from './section';
import type { LinkLike } from './types';

export interface PricePlan {
  key: string;
  name: string;
  price?: string | null;
  per?: string | null;
  note?: string | null;
  features?: string[];
  cta?: LinkLike | null;
  highlight?: boolean | null;
}

export interface PriceExtra {
  key: string;
  label: string;
  price?: string | null;
}

/** A price nobody has decided yet, so a report can count them. */
function isPlaceholder(value?: string | null): boolean {
  return typeof value === 'string' && /^\s*\[.*\]\s*$/.test(value);
}

/**
 * The only public price list on the platform: Liro Business Apps. Konfirs
 * work is priced per client after the questionnaire, so no other host has
 * one.
 *
 * A price that has not been decided is printed as it stands, `[CENA]`, and
 * carries `data-placeholder`, so the admin's report can count what is still
 * open instead of the page inventing a number.
 */
export function PriceList({
  eyebrow,
  heading,
  intro,
  plans,
  extras,
  note,
  anchor,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  plans: PricePlan[];
  extras?: { heading?: string | null; items: PriceExtra[]; note?: string | null } | null;
  note?: string | null;
  anchor?: string | null;
}) {
  if (!plans.length) return null;
  const cards = plans.length + (extras?.items.length ? 1 : 0);
  const grid = cards >= 3 ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2';

  return (
    <Section anchor={anchor}>
      <SectionHeading
        eyebrow={eyebrow}
        heading={heading}
        intro={intro}
        className="mb-10 md:mb-12"
      />
      <InView className={cn('motion-section grid items-stretch gap-5', grid)}>
        {plans.map((plan) => (
          <Card
            key={plan.key}
            as="article"
            size="lg"
            padding="lg"
            raised={Boolean(plan.highlight)}
            className={cn('flex flex-col gap-4', plan.highlight && 'border-accent border-2')}
          >
            <h3 className="text-h3 font-heading text-ink font-semibold">{plan.name}</h3>
            {plan.price ? (
              <p className="flex flex-wrap items-baseline gap-2">
                <span
                  className="text-stat font-heading text-ink font-semibold [letter-spacing:var(--tracking-stat)]"
                  data-placeholder={isPlaceholder(plan.price) ? 'price' : undefined}
                >
                  {plan.price}
                </span>
                {plan.per ? <span className="text-small text-ink-muted">{plan.per}</span> : null}
              </p>
            ) : null}
            {plan.features?.length ? (
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                {plan.features.map((text, index) => (
                  <li key={`${plan.key}-${String(index)}`} className="text-small text-ink-body">
                    {text}
                  </li>
                ))}
              </ul>
            ) : null}
            {plan.note ? <p className="text-caption text-ink-muted">{plan.note}</p> : null}
            <Action cta={plan.cta} className="mt-auto" block arrow={false} />
          </Card>
        ))}

        {extras?.items.length ? (
          <Card as="article" size="lg" padding="lg" className="flex flex-col gap-4">
            {extras.heading ? (
              <h3 className="text-h3 font-heading text-ink font-semibold">{extras.heading}</h3>
            ) : null}
            <dl className="m-0 flex flex-col gap-3">
              {extras.items.map((item, index) => (
                <div
                  key={item.key}
                  className={cn(
                    'text-small flex items-baseline justify-between gap-4',
                    index < extras.items.length - 1 && 'border-border border-b pb-2.5',
                  )}
                >
                  <dt className="text-ink-body">{item.label}</dt>
                  <dd
                    className="text-ink m-0 font-medium"
                    data-placeholder={isPlaceholder(item.price) ? 'price' : undefined}
                  >
                    {item.price}
                  </dd>
                </div>
              ))}
            </dl>
            {extras.note ? (
              <p className="text-caption text-ink-muted mt-auto">{extras.note}</p>
            ) : null}
          </Card>
        ) : null}
      </InView>
      {note ? <SectionNote>{note}</SectionNote> : null}
    </Section>
  );
}
