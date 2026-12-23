'use client';

import * as React from 'react';
import { useSearchParams } from 'next/navigation';

/**
 * Inputs live in the address bar, so a result can be sent to somebody as a
 * link and opened again later. The history entry is replaced rather than
 * pushed: typing in a field should not fill the back button.
 *
 * Nothing is written until the visitor changes something. Round 8 found
 * `/osnivanje-firme` turning into
 * `?form=doo&month=1&fee=12.000&activity=…` the moment it finished
 * loading, and the Liro pricing page into `?paket=regular&korisnika=2`.
 * Nobody had chosen any of that: those are the defaults, written into the
 * address bar as if they were a decision. A reader who then copies the
 * address shares a page that looks configured and is not, and a reader who
 * looks at the bar sees noise before they have done anything.
 *
 * A value that is back at its default also leaves the address again, so
 * changing a field and changing it back gives the clean address, not one
 * that records the journey.
 */
export function useUrlState<T extends Record<string, string>>(
  defaults: T,
): [T, (patch: Partial<T>) => void, () => string] {
  // The address as the server saw it too. Read from `window`, a page opened
  // with values in its address was drawn with the defaults on the server and
  // with the values in the browser, and React reported the difference.
  const address = useSearchParams();
  const [values, setValues] = React.useState<T>(() => {
    const out = { ...defaults };
    for (const key of Object.keys(defaults)) {
      const found = address.get(key);
      if (found !== null) out[key as keyof T] = found as T[keyof T];
    }
    return out;
  });

  // Has the visitor touched anything? A page that arrives with values in
  // its address counts as touched: those values are somebody's choice,
  // made earlier, and they belong in the bar.
  const [touched, setTouched] = React.useState(() =>
    Object.keys(defaults).some((key) => address.has(key)),
  );

  const update = React.useCallback((patch: Partial<T>) => {
    setTouched(true);
    setValues((previous) => ({ ...previous, ...patch }));
  }, []);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!touched) return;
    const params = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(values)) {
      if (value === '' || value === undefined || value === defaults[key]) params.delete(key);
      else params.set(key, String(value));
    }
    const query = params.toString();
    const next = `${window.location.pathname}${query ? `?${query}` : ''}`;
    window.history.replaceState(null, '', next);
    // `defaults` is a literal written at the call site, so it is a new
    // object every render and cannot be a dependency; the values are what
    // this effect is about.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values, touched]);

  // The address itself is not mirrored in state: the effect above has already
  // written it, so the copy button reads the live one when it is pressed.
  const currentHref = React.useCallback(
    () => (typeof window === 'undefined' ? '' : window.location.href),
    [],
  );

  return [values, update, currentHref];
}

/** A number typed by a person: spaces and full stops as group marks, a comma as the decimal. */
export function parseSerbianNumber(input: string): number {
  if (!input) return 0;
  const normalised = input
    .replace(/\s/g, '')
    .replace(/\.(?=\d{3}\b)/g, '')
    .replace(',', '.');
  const value = Number(normalised);
  return Number.isFinite(value) ? value : 0;
}
