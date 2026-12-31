import * as React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';
import { InView } from '@/components/motion/in-view';
import { BuyerSwitch } from '@/components/prices/buyer-switch';
import { Amount, Price, TrialMark, type PriceLabels } from '@/components/prices/price';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { InPlan } from '@/lib/prices/store';
import type { Amounts, PriceWords } from '@/lib/prices/words';
import { Action } from './action';
import { PlanConfigurator, type ConfiguratorData } from './plan-configurator';
import { Section, SectionHeading, SectionNote } from './section';
import type { LinkLike } from './types';

export interface PriceListPlan {
  key: string;
  name: string;
  description: string;
  features: string[];
  highlight: boolean;
  badge: string | null;
  price: PriceWords;
  cta: LinkLike | null;
}

export type DetailCell = { state: InPlan } | { text: string };

export interface DetailRow {
  key: string;
  name: string;
  description?: string;
  /** What it is in each package, in the order of the packages. */
  cells: DetailCell[];
  price: PriceWords | null;
}

export interface DetailSection {
  key: string;
  title: string;
  rows: DetailRow[];
}

export interface PriceListBundle {
  key: string;
  name: string;
  description: string;
  parts: string[];
  price: PriceWords;
  saving: Amounts | null;
  cta: LinkLike | null;
}

export interface PriceListLabels {
  prices: PriceLabels;
  buyer: { legend: string; company: string; person: string };
  what: string;
  price: string;
  included: string;
  available: string;
  no: string;
  /** Read in place of a column of "Na upit" repeated in every row. */
  allOnRequest: string;
  bundles: string;
  saving: string;
}

/**
 * The price list of one product, whatever the product is.
 *
 * Everything in it comes from the catalogue in the admin: the packages, the
 * modules, how much of what goes with each, the add-ons, and what is cheaper
 * together. A thing that has no price reads "Na upit". A limit nobody has
 * put a number on is not drawn, because a row of empty cells tells a reader
 * only that something is missing.
 */
export function PriceList({
  eyebrow,
  heading,
  intro,
  plans,
  details,
  detailsHeading,
  detailsNote,
  bundles,
  note,
  anchor,
  spacing,
  centred = false,
  labels,
  configurator,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  plans: PriceListPlan[];
  details: DetailSection[];
  detailsHeading?: string | null;
  detailsNote?: string | null;
  bundles: PriceListBundle[];
  note?: string | null;
  anchor?: string | null;
  spacing?: 'normal' | 'tight' | 'loose' | null;
  /** A short page: the head stands in the middle, the cards read as they do elsewhere. */
  centred?: boolean;
  labels: PriceListLabels;
  configurator?: ConfiguratorData | null;
}) {
  if (!plans.length && !bundles.length) return null;
  const grid =
    plans.length === 1
      ? cn('max-w-xl', centred && 'mx-auto')
      : plans.length === 3 || plans.length > 4
        ? 'md:grid-cols-2 lg:grid-cols-3'
        : plans.length === 4
          ? 'md:grid-cols-2 xl:grid-cols-4'
          : 'md:grid-cols-2';
  const priced = details.some((part) => part.rows.some((row) => row.price?.amount));
  const anyVat =
    [...plans, ...bundles].some((one) => one.price.regular.gross !== null) ||
    details.some((part) => part.rows.some((row) => row.price?.regular.gross));

  return (
    <Section anchor={anchor} spacing={spacing ?? 'normal'}>
      <div className={cn(centred && 'centred')}>
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          intro={intro}
          align={centred ? 'center' : 'start'}
          className={anyVat ? 'mb-6' : 'mb-10 md:mb-12'}
        />
        {anyVat ? <BuyerSwitch labels={labels.buyer} className="mb-8" /> : null}
      </div>

      {plans.length ? (
        <InView className={cn('motion-section grid items-stretch gap-5', grid)}>
          {plans.map((plan) => (
            <Card
              key={plan.key}
              as="article"
              size="lg"
              padding="lg"
              raised={plan.highlight}
              data-plan={plan.key}
              className={cn('flex flex-col gap-4', plan.highlight && 'border-accent border-2')}
            >
              {/* One recommended package: a mark, and the only filled button
                  in the row. Three filled buttons side by side ask somebody
                  to choose between three identical things. */}
              {plan.badge ? (
                <p>
                  <Badge tone={plan.highlight ? 'accent' : 'neutral'}>{plan.badge}</Badge>
                </p>
              ) : null}
              <h3 className="text-h3 font-heading text-ink font-semibold">{plan.name}</h3>
              {plan.description ? (
                // Two lines even where one is enough, so the prices stand level.
                <p
                  className={cn(
                    'text-small text-ink-body -mt-2',
                    plans.length > 1 && 'md:min-h-[2lh]',
                  )}
                >
                  {plan.description}
                </p>
              ) : null}
              <Price price={plan.price} labels={labels.prices} />
              {plan.features.length ? (
                <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
                  {plan.features.map((text) => (
                    <li key={text} className="text-small text-ink-body flex items-start gap-2">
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
              <Action
                cta={plan.cta}
                variant={plan.highlight || plans.length === 1 ? 'primary' : 'secondary'}
                className="mt-auto"
                block
                arrow={false}
              />
            </Card>
          ))}
        </InView>
      ) : null}

      {bundles.length ? (
        <div className={cn(plans.length > 0 && 'mt-12')}>
          {/* With no packages above them, the heading of the section says it. */}
          {plans.length ? (
            <h3 className="text-h3 font-heading text-ink mb-5 font-semibold">{labels.bundles}</h3>
          ) : null}
          <Bundles bundles={bundles} labels={labels} under={plans.length ? 'h3' : 'h2'} />
        </div>
      ) : null}

      {details.length ? (
        <div className="mt-12">
          {detailsHeading ? (
            <h3 className="text-h3 font-heading text-ink mb-5 font-semibold">{detailsHeading}</h3>
          ) : null}
          {!priced && details.some((part) => part.rows.some((row) => row.price)) ? (
            <p className="text-ink-body measure mb-5">{labels.allOnRequest}</p>
          ) : null}
          <DetailCards details={details} plans={plans} priced={priced} labels={labels} />
          <DetailTable
            details={details}
            plans={plans}
            priced={priced}
            labels={labels}
            caption={detailsHeading ?? labels.what}
          />
          {detailsNote ? <SectionNote>{detailsNote}</SectionNote> : null}
        </div>
      ) : null}

      {configurator ? <PlanConfigurator {...configurator} /> : null}
      {note ? (
        <div className={cn(centred && 'centred')}>
          <SectionNote>{note}</SectionNote>
        </div>
      ) : null}
    </Section>
  );
}

/** Several things for one price, and what that saves. */
export function Bundles({
  bundles,
  labels,
  under = 'h3',
}: {
  bundles: PriceListBundle[];
  /** The heading they stand under; theirs is the next one down. */
  under?: 'h2' | 'h3';
  labels: Pick<PriceListLabels, 'prices' | 'saving'>;
}) {
  const Heading = under === 'h2' ? 'h3' : 'h4';
  return (
    <div className="grid gap-5 md:grid-cols-2">
      {bundles.map((bundle) => (
        <Card
          key={bundle.key}
          as="article"
          size="lg"
          padding="lg"
          data-bundle={bundle.key}
          className="flex flex-col gap-4"
        >
          <Heading className="font-heading text-ink text-lg font-semibold">{bundle.name}</Heading>
          {bundle.description ? (
            <p className="text-small text-ink-body -mt-2">{bundle.description}</p>
          ) : null}
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {bundle.parts.map((part) => (
              <li key={part} className="text-small text-ink-body flex items-start gap-2">
                <Check
                  aria-hidden
                  strokeWidth={2}
                  className="text-accent-text mt-0.5 size-4 shrink-0"
                />
                {part}
              </li>
            ))}
          </ul>
          <Price price={bundle.price} labels={labels.prices} />
          {bundle.saving ? (
            <p className="text-small text-ink-body" data-saving>
              {labels.saving}{' '}
              <Amount value={bundle.saving} labels={labels.prices} taxClassName="text-ink-muted" />
            </p>
          ) : null}
          <Action cta={bundle.cta} variant="secondary" className="mt-auto" block arrow={false} />
        </Card>
      ))}
    </div>
  );
}

/**
 * On a phone a table of five columns is a table nobody can read, so each row
 * becomes a card with one line per package.
 */
function DetailCards({
  details,
  plans,
  priced,
  labels,
}: {
  details: DetailSection[];
  plans: PriceListPlan[];
  priced: boolean;
  labels: PriceListLabels;
}) {
  return (
    <div className="flex flex-col gap-8 md:hidden">
      {details.map((part) => (
        <div key={part.key}>
          <h4 className="text-ink-muted mb-3 text-sm font-semibold">{part.title}</h4>
          <ul className="flex list-none flex-col gap-4 p-0">
            {part.rows.map((row) => (
              <li
                key={row.key}
                className="border-border bg-surface depth-rest rounded-xl border p-5"
              >
                <p className="font-heading text-ink text-lg font-semibold">{row.name}</p>
                {row.description ? (
                  <p className="text-ink-body mt-1 text-sm">{row.description}</p>
                ) : null}
                {priced && row.price ? (
                  <RowPrice price={row.price} labels={labels} className="mt-2 text-sm" />
                ) : null}
                <dl className="border-border mt-4 flex flex-col gap-2 border-t pt-4">
                  {plans.map((plan, at) => (
                    <div key={plan.key} className="flex items-center justify-between gap-3">
                      <dt className="text-small text-ink-muted">{plan.name}</dt>
                      <dd className="text-small">
                        <Mark cell={row.cells[at]} labels={labels} />
                      </dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function DetailTable({
  details,
  plans,
  priced,
  labels,
  caption,
}: {
  details: DetailSection[];
  plans: PriceListPlan[];
  priced: boolean;
  labels: PriceListLabels;
  caption: string;
}) {
  return (
    <div className="border-border bg-surface depth-rest hidden overflow-x-auto rounded-xl border md:block">
      <table className="w-full border-collapse text-left">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-surface-sunken border-border border-b">
            <th scope="col" className="text-small text-ink px-5 py-4 font-semibold">
              {labels.what}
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
            {priced ? (
              <th scope="col" className="text-small text-ink px-5 py-4 text-end font-semibold">
                {labels.price}
              </th>
            ) : null}
          </tr>
        </thead>
        {details.map((part) => (
          <tbody key={part.key}>
            {details.length > 1 ? (
              <tr className="bg-surface-sunken/60 border-border border-b">
                <th
                  scope="rowgroup"
                  colSpan={plans.length + (priced ? 2 : 1)}
                  className="text-ink px-5 py-3 text-start text-sm font-semibold"
                >
                  {part.title}
                </th>
              </tr>
            ) : null}
            {part.rows.map((row) => (
              <tr key={row.key} className="border-border border-b last:border-0">
                <th scope="row" className="px-5 py-4 text-start font-normal align-top">
                  <span className="text-ink block font-medium">{row.name}</span>
                  {row.description ? (
                    <span className="text-ink-body mt-0.5 block text-sm">{row.description}</span>
                  ) : null}
                </th>
                {plans.map((plan, at) => (
                  <td key={plan.key} className="text-small px-5 py-4 text-center align-top">
                    <Mark cell={row.cells[at]} labels={labels} />
                  </td>
                ))}
                {priced ? (
                  <td className="text-small text-ink px-5 py-4 text-end align-top">
                    {row.price ? <RowPrice price={row.price} labels={labels} /> : null}
                  </td>
                ) : null}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
    </div>
  );
}

function RowPrice({
  price,
  labels,
  className,
}: {
  price: PriceWords;
  labels: PriceListLabels;
  className?: string;
}) {
  return (
    <div className={cn('tabular-nums', className)}>
      <p className="text-ink font-medium">
        <Amount value={price.regular} labels={labels.prices} taxClassName="text-xs" />{' '}
        {price.per ? <span className="text-ink-muted font-normal">{price.per}</span> : null}{' '}
        {price.trial ? <TrialMark>{labels.prices.trial}</TrialMark> : null}
      </p>
      {price.client ? (
        <p className="text-ink-body text-xs">
          {labels.prices.client} <Amount value={price.client} labels={labels.prices} tax={false} />
        </p>
      ) : null}
    </div>
  );
}

/** What something is in one package: a number, included, available, or not there. */
function Mark({
  cell,
  labels,
}: {
  cell: DetailCell | undefined;
  labels: Pick<PriceListLabels, 'included' | 'available' | 'no'>;
}) {
  if (cell && 'text' in cell) {
    return <span className="text-ink font-medium tabular-nums">{cell.text}</span>;
  }
  if (cell?.state === 'included') {
    return (
      <span className="text-accent-text inline-flex items-center gap-1.5 font-medium">
        <Check className="size-4 shrink-0" aria-hidden strokeWidth={2} />
        {labels.included}
      </span>
    );
  }
  if (cell?.state === 'available') {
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
