'use client';

import * as React from 'react';
import { cn } from '@/lib/cn';

export type Buyer = 'company' | 'person';

const KEY = 'konfirs-kupac';
const EVENT = 'konfirs:kupac';

const remembered = (): Buyer => {
  try {
    return window.localStorage.getItem(KEY) === 'person' ? 'person' : 'company';
  } catch {
    // A browser that keeps nothing asks again on the next page.
    return document.documentElement.dataset.buyer === 'person' ? 'person' : 'company';
  }
};

const listen = (tell: () => void) => {
  window.addEventListener(EVENT, tell);
  window.addEventListener('storage', tell);
  return () => {
    window.removeEventListener(EVENT, tell);
    window.removeEventListener('storage', tell);
  };
};

export function chooseBuyer(buyer: Buyer): void {
  document.documentElement.dataset.buyer = buyer;
  try {
    window.localStorage.setItem(KEY, buyer);
  } catch {
    // Still shown on this page.
  }
  window.dispatchEvent(new Event(EVENT));
}

/** Who the prices are read by, the same on every page and at the checkout. */
export function useBuyer(): Buyer {
  const buyer = React.useSyncExternalStore(listen, remembered, () => 'company' as const);
  React.useEffect(() => {
    document.documentElement.dataset.buyer = buyer;
  }, [buyer]);
  return buyer;
}

/**
 * "Kupujem kao: firma / fizičko lice".
 *
 * A company is what is assumed, because most of what is sold here is sold to
 * companies. The choice is kept in the browser and nowhere else.
 */
export function BuyerSwitch({
  labels,
  className,
}: {
  labels: { legend: string; company: string; person: string };
  className?: string;
}) {
  const buyer = useBuyer();
  const name = React.useId();
  return (
    <fieldset className={cn('m-0 flex flex-wrap items-center gap-3 border-0 p-0', className)}>
      <legend className="text-small text-ink-body float-left mr-3 p-0">{labels.legend}</legend>
      <span className="border-border-control bg-surface-sunken inline-flex gap-1 rounded-[var(--radius)] border p-1">
        {(['company', 'person'] as const).map((one) => (
          <label
            key={one}
            className={cn(
              'flex min-h-11 cursor-pointer items-center rounded-[var(--radius-sm)] border px-3 text-sm font-medium',
              'focus-within:ring-accent/30 focus-within:ring-2',
              one === buyer
                ? 'bg-surface text-ink border-border-control'
                : 'text-ink-body hover:text-ink border-transparent',
            )}
          >
            <input
              type="radio"
              name={name}
              value={one}
              checked={one === buyer}
              onChange={() => {
                chooseBuyer(one);
              }}
              className="sr-only"
            />
            {labels[one]}
          </label>
        ))}
      </span>
    </fieldset>
  );
}
