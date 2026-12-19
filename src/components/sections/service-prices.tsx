import * as React from 'react';
import { Badge } from '@/components/ui/badge';
import { Section, SectionHeading } from './section';
import { PriceFilter } from '@/components/library/price-filter';
import { cn } from '@/lib/cn';

export interface ServicePriceRow {
  id: string | number;
  name: string;
  group: string;
  clientPrice?: string | null;
  regularPrice?: string | null;
  unit?: string | null;
  online?: boolean;
  explanation?: string | null;
}

export interface ServicePriceGroup {
  title: string;
  rows: ServicePriceRow[];
}

/**
 * The price list of additional services.
 *
 * A desktop reads it as a table, because that is what a price list is: a
 * name, two prices and a unit, scanned down a column. A phone cannot show
 * four columns at a readable size, so each row becomes a card there, and
 * the two prices sit beside each other inside it.
 *
 * Two prices because a client who already keeps their books here pays
 * less. An empty price is "Na upit" rather than zero, and "/" is a service
 * that is not offered in that case; neither is a number, so neither is
 * printed as one.
 *
 * The longer explanations are under the table, and a row that has one
 * links down to it. Putting them in the row would make every row three
 * lines tall for the sake of the few that need it.
 */
export function ServicePrices({
  eyebrow,
  heading,
  intro,
  notes,
  groups,
  labels,
  anchor,
  spacing,
}: {
  eyebrow?: string | null;
  heading?: string | null;
  intro?: string | null;
  notes: string[];
  groups: ServicePriceGroup[];
  labels: {
    service: string;
    clientPrice: string;
    regularPrice: string;
    unit: string;
    online: string;
    onRequest: string;
    notOffered: string;
    more: string;
    explanations: string;
    search: string;
    searchPlaceholder: string;
    all: string;
    empty: string;
  };
  anchor?: string | null;
  spacing?: 'normal' | 'tight' | 'loose' | null;
}) {
  if (!groups.length) return null;

  const withText = groups.flatMap((group) =>
    group.rows.filter((row) => (row.explanation ?? '').trim() !== ''),
  );

  return (
    <Section anchor={anchor} spacing={spacing ?? 'normal'}>
      <SectionHeading eyebrow={eyebrow} heading={heading} intro={intro} />

      {notes.length ? (
        <ul className="text-ink-body measure mt-6 flex list-disc flex-col gap-2 ps-5">
          {notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      ) : null}

      {/* Search and the group chips. The list is long by design, and a
          reader who came for one service should not read the rest. */}
      <PriceFilter
        groups={groups.map((group) => group.title)}
        labels={{
          search: labels.search,
          placeholder: labels.searchPlaceholder,
          all: labels.all,
          empty: labels.empty,
        }}
        className="mt-8"
      />

      <div data-price-table className="mt-6">
        {/* The table, from `md` up. */}
        <div className="border-border bg-surface depth-rest hidden overflow-hidden rounded-xl border md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-surface-sunken border-border border-b">
                <th scope="col" className="text-small text-ink px-5 py-4 font-semibold">
                  {labels.service}
                </th>
                <th scope="col" className="text-small text-ink px-5 py-4 text-end font-semibold">
                  {labels.clientPrice}
                </th>
                <th scope="col" className="text-small text-ink px-5 py-4 text-end font-semibold">
                  {labels.regularPrice}
                </th>
                <th scope="col" className="text-small text-ink px-5 py-4 font-semibold">
                  {labels.unit}
                </th>
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => (
                <React.Fragment key={group.title}>
                  <tr className="bg-surface-sunken/60 border-border border-b">
                    <th
                      scope="colgroup"
                      colSpan={4}
                      data-price-group={group.title}
                      className="text-ink px-5 py-3 text-start text-xs font-semibold tracking-wide uppercase"
                    >
                      {group.title}
                    </th>
                  </tr>
                  {group.rows.map((row) => (
                    <tr
                      key={row.id}
                      data-price-row
                      data-group={group.title}
                      data-name={row.name.toLocaleLowerCase('sr-Latn')}
                      className="border-border border-b last:border-0"
                    >
                      <th scope="row" className="px-5 py-3 text-start font-normal align-top">
                        <span className="text-ink flex flex-wrap items-center gap-2">
                          {row.name}
                          {row.online ? <Badge tone="accent">{labels.online}</Badge> : null}
                          {(row.explanation ?? '').trim() ? (
                            <a
                              href={`#usluga-${String(row.id)}`}
                              className="text-accent-text text-sm underline underline-offset-4"
                            >
                              {labels.more}
                            </a>
                          ) : null}
                        </span>
                      </th>
                      <Price value={row.clientPrice} labels={labels} />
                      <Price value={row.regularPrice} labels={labels} muted />
                      <td className="text-small text-ink-body px-5 py-3 align-top">{row.unit}</td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {/* Cards on a phone. */}
        <ul className="flex list-none flex-col gap-4 p-0 md:hidden">
          {groups.map((group) => (
            <React.Fragment key={group.title}>
              <li
                data-price-group={group.title}
                className="text-ink-muted pt-2 text-xs font-semibold tracking-wide uppercase"
              >
                {group.title}
              </li>
              {group.rows.map((row) => (
                <li
                  key={row.id}
                  data-price-row
                  data-group={group.title}
                  data-name={row.name.toLocaleLowerCase('sr-Latn')}
                  className="border-border bg-surface depth-rest rounded-xl border p-5"
                >
                  <p className="text-ink flex flex-wrap items-center gap-2 font-medium">
                    {row.name}
                    {row.online ? <Badge tone="accent">{labels.online}</Badge> : null}
                  </p>
                  {row.unit ? <p className="text-ink-body mt-1 text-sm">{row.unit}</p> : null}
                  <dl className="border-border mt-4 flex flex-wrap gap-x-8 gap-y-2 border-t pt-4">
                    <div>
                      <dt className="text-ink-muted text-xs tracking-wide uppercase">
                        {labels.clientPrice}
                      </dt>
                      <dd className="text-ink font-medium">{written(row.clientPrice, labels)}</dd>
                    </div>
                    <div>
                      <dt className="text-ink-muted text-xs tracking-wide uppercase">
                        {labels.regularPrice}
                      </dt>
                      <dd className="text-ink-body">{written(row.regularPrice, labels)}</dd>
                    </div>
                  </dl>
                  {(row.explanation ?? '').trim() ? (
                    <p className="mt-3">
                      <a
                        href={`#usluga-${String(row.id)}`}
                        className="text-accent-text text-sm underline underline-offset-4"
                      >
                        {labels.more}
                      </a>
                    </p>
                  ) : null}
                </li>
              ))}
            </React.Fragment>
          ))}
        </ul>
      </div>

      {withText.length ? (
        <section className="mt-12">
          <h3 className="font-heading text-ink text-xl font-semibold">{labels.explanations}</h3>
          <dl className="mt-6 flex flex-col gap-6">
            {withText.map((row) => (
              <div key={row.id} id={`usluga-${String(row.id)}`} className="scroll-mt-24">
                <dt className="text-ink font-medium">{row.name}</dt>
                <dd className="text-ink-body measure mt-1">{row.explanation}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </Section>
  );
}

/** One price cell, right aligned, with the words where a number is absent. */
function Price({
  value,
  labels,
  muted,
}: {
  value?: string | null;
  labels: { onRequest: string; notOffered: string };
  muted?: boolean;
}) {
  return (
    <td
      className={cn(
        'text-small px-5 py-3 text-end align-top tabular-nums whitespace-nowrap',
        muted ? 'text-ink-body' : 'text-ink font-medium',
      )}
    >
      {written(value, labels)}
    </td>
  );
}

/**
 * What a price cell says.
 *
 * A number is grouped the way every other figure on the site is grouped.
 * Empty means nobody has set it, which reads "Na upit"; a slash means the
 * service is not offered in that case, which reads as words and not as a
 * punctuation mark somebody has to decode.
 */
function written(
  value: string | null | undefined,
  labels: { onRequest: string; notOffered: string },
): string {
  const text = (value ?? '').trim();
  if (text === '') return labels.onRequest;
  if (text === '/' || text === '-') return labels.notOffered;
  const digits = text.replace(/\s/g, '');
  if (/^\d+$/.test(digits)) return digits.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return text;
}
