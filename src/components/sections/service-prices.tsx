import * as React from 'react';
import { Download } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { PriceFilter } from '@/components/library/price-filter';
import { BuyerSwitch } from '@/components/prices/buyer-switch';
import { Amount, TrialMark, type PriceLabels } from '@/components/prices/price';
import { cn } from '@/lib/cn';
import type { PriceWords } from '@/lib/prices/words';
import { Section, SectionHeading } from './section';

export interface ServicePriceRow {
  id: string | number;
  /** The id of the row on the page, so a link can lead to it. */
  anchor: string;
  name: string;
  price: PriceWords;
  unit?: string | null;
  online?: boolean;
  explanation?: string | null;
}

export interface ServicePriceGroup {
  title: string;
  note?: string | null;
  rows: ServicePriceRow[];
}

export interface ServicePriceLabels {
  prices: PriceLabels;
  buyer: { legend: string; company: string; person: string };
  allNet: string;
  allGross: string;
  service: string;
  clientPrice: string;
  regularPrice: string;
  unit: string;
  online: string;
  more: string;
  explanations: string;
  search: string;
  searchPlaceholder: string;
  all: string;
  empty: string;
  pdf: string;
}

/**
 * The price list of additional services.
 *
 * A desktop reads it as a table, because that is what a price list is: a
 * name, two prices and a unit, scanned down a column. A phone cannot show
 * four columns at a readable size, so each row becomes a card there, with
 * both prices under their names and nothing to scroll sideways.
 *
 * What a client does not pay for separately stands above the tables, and
 * what is added to a price stands below them, because those are the two
 * things the figures alone do not say.
 */
export function ServicePrices({
  eyebrow,
  heading,
  intro,
  notes,
  included,
  groups,
  rules,
  pdfHref,
  labels,
  anchor,
  spacing,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  notes: string[];
  included?: {
    title?: string | null;
    lead?: string | null;
    items: string[];
    after?: string | null;
  } | null;
  groups: ServicePriceGroup[];
  rules?: { title?: string | null; items: { title: string; text: string }[] } | null;
  pdfHref?: string | null;
  labels: ServicePriceLabels;
  anchor?: string | null;
  spacing?: 'normal' | 'tight' | 'loose' | null;
}) {
  if (!groups.length) return null;

  const withText = groups.flatMap((group) =>
    group.rows.filter((row) => (row.explanation ?? '').trim() !== ''),
  );
  const vat = groups.some((group) => group.rows.some((row) => row.price.regular.gross !== null));

  return (
    <Section anchor={anchor} spacing={spacing ?? 'normal'}>
      <SectionHeading eyebrow={eyebrow} heading={heading} />

      <div className="measure mt-5 flex flex-col gap-3">
        {vat ? (
          <p className="text-ink font-medium">
            <span data-for="company">{labels.allNet}</span>
            <span data-for="person">{labels.allGross}</span>
          </p>
        ) : null}
        {intro ? <p className="text-ink-body">{intro}</p> : null}
        {notes.map((note) => (
          <p key={note} className="text-ink-body">
            {note}
          </p>
        ))}
      </div>

      {included?.items.length ? (
        <div className="border-border bg-surface-sunken mt-8 rounded-xl border p-5 md:p-7">
          {included.title ? (
            <h3 className="font-heading text-ink text-xl font-semibold">{included.title}</h3>
          ) : null}
          {included.lead ? <p className="text-ink-body mt-2">{included.lead}</p> : null}
          <ul className="text-ink-body mt-4 grid list-disc gap-x-10 gap-y-2 ps-5 md:grid-cols-2">
            {included.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {included.after ? <p className="text-ink-body mt-4">{included.after}</p> : null}
        </div>
      ) : null}

      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        {vat ? <BuyerSwitch labels={labels.buyer} /> : <span />}
        {pdfHref ? (
          <Button asChild variant="secondary">
            <a href={pdfHref} download>
              <Download aria-hidden strokeWidth={1.5} />
              {labels.pdf}
            </a>
          </Button>
        ) : null}
      </div>

      {/* The list is long by design, and a reader who came for one service
          should not have to read the rest. */}
      <PriceFilter
        groups={groups.map((group) => group.title)}
        labels={{
          search: labels.search,
          placeholder: labels.searchPlaceholder,
          all: labels.all,
          empty: labels.empty,
        }}
        className="mt-6"
      />

      <div data-price-table className="mt-6 flex flex-col gap-8">
        {groups.map((group) => (
          <div key={group.title} data-price-group={group.title}>
            <h3 className="font-heading text-ink text-xl font-semibold">{group.title}</h3>
            {group.note ? <p className="text-ink-body measure mt-2 text-sm">{group.note}</p> : null}
            <div
              role="table"
              aria-label={group.title}
              className="md:border-border md:bg-surface md:depth-rest mt-4 md:overflow-hidden md:rounded-xl md:border"
            >
              <div role="rowgroup" className="max-md:sr-only">
                <div role="row" className={cn(COLUMNS, 'bg-surface-sunken border-border border-b')}>
                  <Head>{labels.service}</Head>
                  <Head end>{labels.clientPrice}</Head>
                  <Head end>{labels.regularPrice}</Head>
                  <Head>{labels.unit}</Head>
                </div>
              </div>
              <div role="rowgroup" className="flex flex-col gap-4 md:gap-0">
                {group.rows.map((row) => (
                  <Row key={row.id} row={row} group={group.title} labels={labels} />
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      {rules?.items.length ? (
        <div className="mt-12">
          {rules.title ? (
            <h3 className="font-heading text-ink text-xl font-semibold">{rules.title}</h3>
          ) : null}
          <dl className="mt-5 grid gap-x-10 gap-y-5 md:grid-cols-2">
            {rules.items.map((rule) => (
              <div key={rule.title}>
                <dt className="text-ink font-medium">{rule.title}</dt>
                <dd className="text-ink-body mt-1">{rule.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      {withText.length ? (
        <div className="mt-12">
          <h3 className="font-heading text-ink text-xl font-semibold">{labels.explanations}</h3>
          <dl className="mt-6 flex flex-col gap-6">
            {withText.map((row) => (
              <div key={row.id} id={`o-${row.anchor}`} className="scroll-mt-24">
                <dt className="text-ink font-medium">{row.name}</dt>
                <dd className="text-ink-body measure mt-1">{row.explanation}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}
    </Section>
  );
}

const COLUMNS =
  'md:grid md:grid-cols-[minmax(0,1fr)_minmax(8rem,10rem)_minmax(8rem,10rem)_minmax(0,13rem)]';

function Head({ children, end }: { children: React.ReactNode; end?: boolean }) {
  return (
    <div
      role="columnheader"
      className={cn('text-small text-ink px-5 py-4 font-semibold', end && 'text-end')}
    >
      {children}
    </div>
  );
}

/**
 * One service, written once. It is a row of the table on a wide screen and a
 * card on a phone, so a link to it leads to the same place on both.
 */
function Row({
  row,
  group,
  labels,
}: {
  row: ServicePriceRow;
  group: string;
  labels: ServicePriceLabels;
}) {
  const client = row.price.client ?? row.price.regular;
  return (
    <div
      role="row"
      id={row.anchor}
      data-price-row
      data-group={group}
      data-name={row.name.toLocaleLowerCase()}
      className={cn(
        COLUMNS,
        'target:bg-accent-soft scroll-mt-28',
        'max-md:border-border max-md:bg-surface max-md:depth-rest max-md:rounded-xl max-md:border max-md:p-5',
        'md:border-border md:border-b md:last:border-0',
      )}
    >
      <div role="rowheader" className="md:px-5 md:py-3">
        <span className="text-ink flex flex-wrap items-center gap-2 max-md:font-medium">
          {row.name}
          {row.online ? <Badge tone="accent">{labels.online}</Badge> : null}
          {row.price.trial ? <TrialMark>{labels.prices.trial}</TrialMark> : null}
          {(row.explanation ?? '').trim() ? (
            <a
              href={`#o-${row.anchor}`}
              className="text-accent-text text-sm underline underline-offset-4"
            >
              {labels.more}
            </a>
          ) : null}
        </span>
      </div>
      <Cell label={labels.clientPrice} className="text-ink font-medium max-md:mt-4">
        <Amount value={client} labels={labels.prices} tax={false} />
      </Cell>
      <Cell label={labels.regularPrice} className="text-ink-body max-md:mt-2">
        <Amount value={row.price.regular} labels={labels.prices} tax={false} />
      </Cell>
      <div role="cell" className="text-small text-ink-body max-md:mt-3 md:px-5 md:py-3">
        {row.unit}
      </div>
    </div>
  );
}

function Cell({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role="cell"
      className={cn(
        'text-small tabular-nums max-md:flex max-md:justify-between max-md:gap-4 md:px-5 md:py-3 md:text-end',
        className,
      )}
    >
      <span aria-hidden className="text-ink-muted font-normal md:hidden">
        {label}
      </span>
      <span>{children}</span>
    </div>
  );
}
