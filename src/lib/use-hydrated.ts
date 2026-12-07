'use client';

import * as React from 'react';

const never = (): (() => void) => () => {};
const onClient = (): boolean => true;
const onServer = (): boolean => false;

/**
 * True once the component has been hydrated in a browser, false in the HTML
 * the server sends.
 *
 * It exists so that a form can be built twice from the same code: once as
 * plain HTML, with every field on the page and one button at the bottom, and
 * once as a wizard. The store never changes, so this costs one subscription
 * and no re-render beyond hydration itself; it is deliberately not an effect,
 * because an effect that sets state runs after paint and would show the long
 * form for a frame before folding it up.
 */
export function useHydrated(): boolean {
  return React.useSyncExternalStore(never, onClient, onServer);
}
