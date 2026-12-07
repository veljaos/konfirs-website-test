'use client';

import * as React from 'react';

/**
 * Inputs live in the address bar, so a result can be sent to somebody as a
 * link and opened again later. The history entry is replaced rather than
 * pushed: typing in a field should not fill the back button.
 */
export function useUrlState<T extends Record<string, string>>(
  defaults: T,
): [T, (patch: Partial<T>) => void, () => string] {
  const [values, setValues] = React.useState<T>(() => {
    if (typeof window === 'undefined') return defaults;
    const params = new URLSearchParams(window.location.search);
    const out = { ...defaults };
    for (const key of Object.keys(defaults)) {
      const found = params.get(key);
      if (found !== null) out[key as keyof T] = found as T[keyof T];
    }
    return out;
  });

  const update = React.useCallback((patch: Partial<T>) => {
    setValues((previous) => ({ ...previous, ...patch }));
  }, []);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(values)) {
      if (value === '' || value === undefined) params.delete(key);
      else params.set(key, String(value));
    }
    const query = params.toString();
    const next = `${window.location.pathname}${query ? `?${query}` : ''}`;
    window.history.replaceState(null, '', next);
  }, [values]);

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
