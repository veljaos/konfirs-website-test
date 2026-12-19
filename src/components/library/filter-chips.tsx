'use client';

import * as React from 'react';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { Check } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * The categories of a library, as chips that turn on and off.
 *
 * They used to be tabs: one category at a time, and choosing a second one
 * meant losing the first. Somebody looking for a document about employment
 * wants Ugovori and Odluke at once, and says so by tapping both.
 *
 * The chosen ones live in the address (`?kategorija=Ugovori,Odluke`) rather
 * than in state, so a filtered list can be linked to, opened in a new tab
 * and found again in the history, which is what the tabs got right.
 */
export function FilterChips({
  categories,
  chosen,
  allLabel,
  param = 'kategorija',
}: {
  categories: string[];
  chosen: string[];
  allLabel: string;
  param?: string;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const go = (next: string[]) => {
    const search = new URLSearchParams(params.toString());
    if (next.length) search.set(param, next.join(','));
    else search.delete(param);
    const query = search.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const toggle = (name: string) => {
    go(chosen.includes(name) ? chosen.filter((one) => one !== name) : [...chosen, name]);
  };

  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={allLabel}>
      <button
        type="button"
        onClick={() => {
          go([]);
        }}
        aria-pressed={chosen.length === 0}
        className={cn(
          'inline-flex min-h-10 items-center rounded-full border px-4 text-sm font-medium transition-colors',
          chosen.length === 0
            ? 'border-ink bg-ink text-surface'
            : 'border-border-control text-ink-body hover:border-accent',
        )}
      >
        {allLabel}
      </button>
      {categories.map((name) => {
        const on = chosen.includes(name);
        return (
          <button
            key={name}
            type="button"
            onClick={() => {
              toggle(name);
            }}
            aria-pressed={on}
            className={cn(
              'inline-flex min-h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium transition-colors',
              on
                ? 'border-ink bg-ink text-surface'
                : 'border-border-control text-ink-body hover:border-accent',
            )}
          >
            {on ? <Check aria-hidden strokeWidth={2} className="size-4" /> : null}
            {name}
          </button>
        );
      })}
    </div>
  );
}
