'use client';

import * as React from 'react';
import { Search } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * Search and group chips over the price list.
 *
 * It filters what is already on the page rather than asking the server
 * again: the whole list is one request and a few hundred rows, and a reader
 * typing "registracija" wants the answer as they type, not after a round
 * trip. The rows carry `data-price-row`, `data-group` and `data-name`, so
 * this touches the DOM and nothing else; with JavaScript off the whole
 * list is there, which is the right fallback for a price list.
 *
 * A group whose rows are all hidden hides its own heading, otherwise the
 * table reads as a list of empty headings.
 */
export function PriceFilter({
  groups,
  labels,
  className,
}: {
  groups: string[];
  labels: { search: string; placeholder: string; all: string; empty: string };
  className?: string;
}) {
  const [term, setTerm] = React.useState('');
  const [chosen, setChosen] = React.useState<string[]>([]);
  const [nothing, setNothing] = React.useState(false);

  /*
   * Applied where the change happens rather than in an effect.
   *
   * An effect that sets state is a second render for a filter that is one
   * pass over the DOM, and the lint rule that refuses it is right: this is
   * an event, not a synchronisation. The list is server-rendered whole, so
   * with JavaScript off the reader has the whole price list, which is the
   * right fallback.
   */
  const apply = React.useCallback((text: string, groups: string[]) => {
    const needle = text.trim().toLocaleLowerCase('sr-Latn');
    const rows = document.querySelectorAll<HTMLElement>('[data-price-row]');
    const shown = new Set<string>();

    for (const row of rows) {
      const group = row.dataset.group ?? '';
      const name = row.dataset.name ?? '';
      const matches =
        (needle === '' || name.includes(needle)) && (groups.length === 0 || groups.includes(group));
      row.hidden = !matches;
      if (matches) shown.add(group);
    }

    for (const heading of document.querySelectorAll<HTMLElement>('[data-price-group]')) {
      heading.hidden = !shown.has(heading.dataset.priceGroup ?? '');
    }

    setNothing(rows.length > 0 && shown.size === 0);
  }, []);

  const type = (text: string) => {
    setTerm(text);
    apply(text, chosen);
  };

  const choose = (groups: string[]) => {
    setChosen(groups);
    apply(term, groups);
  };

  const toggle = (name: string) => {
    choose(chosen.includes(name) ? chosen.filter((one) => one !== name) : [...chosen, name]);
  };

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <label className="search-field border-border-control bg-surface flex min-h-12 items-center gap-2 rounded-[var(--radius)] border px-3 sm:max-w-md">
        <Search aria-hidden strokeWidth={1.5} className="text-ink-muted size-5 shrink-0" />
        <span className="sr-only">{labels.search}</span>
        <input
          type="search"
          value={term}
          onChange={(event) => {
            type(event.target.value);
          }}
          placeholder={labels.placeholder}
          className="text-ink min-w-0 flex-1 bg-transparent outline-none"
        />
      </label>

      {groups.length > 1 ? (
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label={labels.all}>
          <button
            type="button"
            onClick={() => {
              choose([]);
            }}
            aria-pressed={chosen.length === 0}
            className={cn(
              'inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors',
              chosen.length === 0
                ? 'border-ink bg-ink text-surface'
                : 'border-border-control text-ink-body hover:border-accent',
            )}
          >
            {labels.all}
          </button>
          {groups.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => {
                toggle(group);
              }}
              aria-pressed={chosen.includes(group)}
              className={cn(
                'inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors',
                chosen.includes(group)
                  ? 'border-ink bg-ink text-surface'
                  : 'border-border-control text-ink-body hover:border-accent',
              )}
            >
              {group}
            </button>
          ))}
        </div>
      ) : null}

      {nothing ? (
        <p className="text-ink-body" role="status">
          {labels.empty}
        </p>
      ) : null}
    </div>
  );
}
