import * as React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';
import { InView } from '@/components/motion/in-view';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Action } from './action';
import { PlanConfigurator } from './plan-configurator';
import { Section, SectionHeading, SectionNote } from './section';
import type { LinkLike } from './types';

export interface PricePlan {
  key: string;
  name: string;
  /** One line under the name: who the package is for. */
  description?: string | null;
  price?: string | null;
  per?: string | null;
  note?: string | null;
  features?: string[];
  cta?: LinkLike | null;
  /** The recommended package: a filled button and a badge. One at most. */
  highlight?: boolean | null;
  /** What the badge says. Written in the admin, not here. */
  badge?: string | null;
}

export type PlanState = 'included' | 'available' | 'no';

export interface PriceExtra {
  key: string;
  label: string;
  /** One sentence: what this add-on does. */
  description?: string | null;
  price?: string | null;
  /** What this add-on is in each package, by the package's key. */
  availability?: { plan: string; state: PlanState }[];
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
 * A price that has not been decided reads "Na upit" and carries
 * `data-placeholder`, so the admin's report can still count what is open
 * while a visitor reads a sentence rather than a note to ourselves. The
 * add-ons are a table of their own under the packages, with a column per
 * package: an add-on that is already in Pro should not look like one more
 * thing to buy.
 */
export function PriceList({
  eyebrow,
  heading,
  intro,
  plans,
  extras,
  note,
  anchor,
  spacing,
  labels,
  configurator,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  plans: PricePlan[];
  extras?: { heading?: string | null; items: PriceExtra[]; note?: string | null } | null;
  note?: string | null;
  anchor?: string | null;
  /** Vertical rhythm, from the admin: on /cenovnik the plans come first. */
  spacing?: 'normal' | 'tight' | 'loose' | null;
  /** The words of the table, in the reader's language. */
  labels: {
    onRequest: string;
    addOn: string;
    price: string;
    included: string;
    available: string;
    no: string;
    /** Read in place of a column of "Na upit" repeated for every add-on. */
    addOnsOnRequest: string;
  };
  /**
   * The little tool under the table, where a visitor assembles their own
   * package and sends it as an enquiry. Left out, the page is the table
   * alone, which is what every host but Liro wants.
   */
  configurator?: {
    enquiryHref: string;
    labels: React.ComponentProps<typeof PlanConfigurator>['labels'];
  } | null;
}) {
  if (!plans.length) return null;
  const grid = plans.length >= 3 ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2';
  const priceOf = (value?: string | null) =>
    !value || isPlaceholder(value) ? labels.onRequest : value;
  const open = (value?: string | null) => !value || isPlaceholder(value);
  // Whether a single add-on has a price yet. While none has, the column is
  // not drawn at all.
  const anyExtraPriced = (extras?.items ?? []).some((item) => !open(item.price));

  return (
    <Section anchor={anchor} spacing={spacing ?? 'normal'}>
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
            {/*
             * One recommended package, marked once: a badge, and the only
             * filled button in the row. Three filled buttons side by side
             * ask somebody to choose between three identical things.
             */}
            {plan.highlight && plan.badge ? (
              <p>
                <Badge tone="accent">{plan.badge}</Badge>
              </p>
            ) : null}
            <h3 className="text-h3 font-heading text-ink font-semibold">{plan.name}</h3>
            {plan.description ? (
              <p className="text-small text-ink-body -mt-2">{plan.description}</p>
            ) : null}
            <p className="flex flex-wrap items-baseline gap-2">
              <span
                className={cn(
                  'font-heading text-ink font-semibold',
                  open(plan.price) ? 'text-h3' : 'text-stat [letter-spacing:var(--tracking-stat)]',
                )}
                data-placeholder={open(plan.price) ? 'price' : undefined}
              >
                {priceOf(plan.price)}
              </span>
              {plan.per && !open(plan.price) ? (
                <span className="text-small text-ink-muted">{plan.per}</span>
              ) : null}
            </p>
            {plan.features?.length ? (
              <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                {plan.features.map((text, index) => (
                  <li
                    key={`${plan.key}-${String(index)}`}
                    className="text-small text-ink-body flex items-start gap-2"
                  >
                    <Check
                      aria-hidden
                      strokeWidth={2}
                      className="text-accent-text mt-0.5 size-4 shrink-0"
                    />
                    {text}
                  </li>
                ))}
              </ul>
            ) : null}
            {plan.note ? <p className="text-caption text-ink-muted">{plan.note}</p> : null}
            <Action
              cta={plan.cta}
              variant={plan.highlight ? 'primary' : 'secondary'}
              className="mt-auto"
              block
              arrow={false}
            />
          </Card>
        ))}
      </InView>

      {extras?.items.length ? (
        <div className="mt-12">
          {extras.heading ? (
            <h3 className="text-h3 font-heading text-ink mb-5 font-semibold">{extras.heading}</h3>
          ) : null}

          {/*
           * A column of "Na upit" repeated eight times says nothing. While
           * no add-on has a price, the column goes away and one sentence
           * above the table says what everybody would otherwise read eight
           * times over.
           */}
          {!anyExtraPriced ? (
            <p className="text-ink-body measure mb-5">{labels.addOnsOnRequest}</p>
          ) : null}

          {/*
           * On a phone a five-column table is a table nobody can read, so
           * each add-on becomes its own small card with one line per
           * package. From `md` it is the table it always was.
           */}
          <ul className="flex list-none flex-col gap-4 p-0 md:hidden">
            {extras.items.map((item) => (
              <li
                key={`card-${item.key}`}
                className="border-border bg-surface depth-rest rounded-xl border p-5"
              >
                <p className="font-heading text-ink text-lg font-semibold">{item.label}</p>
                {item.description ? (
                  <p className="text-ink-body mt-1 text-sm">{item.description}</p>
                ) : null}
                {anyExtraPriced ? (
                  <p className="text-ink mt-2 text-sm font-medium">{priceOf(item.price)}</p>
                ) : null}
                <dl className="border-border mt-4 flex flex-col gap-2 border-t pt-4">
                  {plans.map((plan) => {
                    const state =
                      item.availability?.find((entry) => entry.plan === plan.key)?.state ?? 'no';
                    return (
                      <div
                        key={`card-${item.key}-${plan.key}`}
                        className="flex items-center justify-between gap-3"
                      >
                        <dt className="text-small text-ink-muted">{plan.name}</dt>
                        <dd className="text-small">
                          <StateMark state={state} labels={labels} />
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </li>
            ))}
          </ul>

          <div className="border-border bg-surface depth-rest hidden overflow-x-auto rounded-xl border md:block">
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">{extras.heading ?? labels.addOn}</caption>
              <thead>
                <tr className="bg-surface-sunken border-border border-b">
                  <th scope="col" className="text-small text-ink px-5 py-4 font-semibold">
                    {labels.addOn}
                  </th>
                  {plans.map((plan) => (
                    <th
                      key={plan.key}
                      scope="col"
                      className="text-small text-ink px-5 py-4 text-center font-semibold"
                    >
                      {plan.name}
                    </th>
                  ))}
                  {anyExtraPriced ? (
                    <th
                      scope="col"
                      className="text-small text-ink px-4 py-3 text-end font-semibold"
                    >
                      {labels.price}
                    </th>
                  ) : null}
                </tr>
              </thead>
              <tbody>
                {extras.items.map((item) => (
                  <tr key={item.key} className="border-border border-b last:border-0">
                    <th scope="row" className="px-5 py-4 text-start font-normal align-top">
                      <span className="text-ink block font-medium">{item.label}</span>
                      {item.description ? (
                        <span className="text-ink-body mt-0.5 block text-sm">
                          {item.description}
                        </span>
                      ) : null}
                    </th>
                    {plans.map((plan) => {
                      const state =
                        item.availability?.find((entry) => entry.plan === plan.key)?.state ?? 'no';
                      return (
                        <td
                          key={`${item.key}-${plan.key}`}
                          className="text-small px-5 py-4 text-center align-top"
                        >
                          <StateMark state={state} labels={labels} />
                        </td>
                      );
                    })}
                    {anyExtraPriced ? (
                      <td
                        className="text-small text-ink px-4 py-3 text-end font-medium"
                        data-placeholder={open(item.price) ? 'price' : undefined}
                      >
                        {priceOf(item.price)}
                      </td>
                    ) : null}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {extras.note ? <SectionNote>{extras.note}</SectionNote> : null}
        </div>
      ) : null}
      {configurator ? (
        <PlanConfigurator
          plans={plans}
          extras={extras?.items ?? []}
          labels={configurator.labels}
          enquiryHref={configurator.enquiryHref}
        />
      ) : null}
      {note ? <SectionNote>{note}</SectionNote> : null}
    </Section>
  );
}

/**
 * What an add-on is in one package: included, available, or not there.
 *
 * One mark, used by the table and by the cards, so the two cannot drift
 * apart. Included is the only one that gets the accent: the point of the
 * row is which packages already carry it.
 */
function StateMark({
  state,
  labels,
}: {
  state: PlanState;
  labels: { included: string; available: string; no: string };
}) {
  if (state === 'included') {
    return (
      <span className="text-accent-text inline-flex items-center gap-1.5 font-medium">
        <Check className="size-4 shrink-0" aria-hidden strokeWidth={2} />
        {labels.included}
      </span>
    );
  }
  if (state === 'available') {
    return (
      <span className="border-border-control text-ink-body inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs">
        {labels.available}
      </span>
    );
  }
  return (
    <span className="text-ink-muted">
      <span aria-hidden>&minus;</span>
      <span className="sr-only">{labels.no}</span>
    </span>
  );
}
