'use client';

import * as React from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

const KEY = 'konfirs:kalendar-profil';

/**
 * The profile a reader chose, remembered for the next visit.
 *
 * A paušalac who filters the calendar once should not have to do it again
 * every time, and the obvious place to keep that is the browser: it is a
 * preference, not a fact about them, and it never needs to reach the server.
 *
 * What it does, in order: if the address names a profile, remember it. If it
 * does not and something is remembered, go to the remembered one, replacing
 * the entry so the back button does not bounce between the two.
 *
 * It renders nothing, and the page is complete and correct without it: with
 * no JavaScript the calendar simply opens on every profile, which is what it
 * did before.
 */
export function RememberProfile() {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const chosen = search.get('profil');

  React.useEffect(() => {
    try {
      if (chosen) {
        window.localStorage.setItem(KEY, chosen);
        return;
      }
      const remembered = window.localStorage.getItem(KEY);
      if (!remembered || remembered === 'svi') return;

      const next = new URLSearchParams(search.toString());
      next.set('profil', remembered);
      router.replace(`${pathname}?${next.toString()}`, { scroll: false });
    } catch {
      // A browser that refuses storage is a browser that does not remember.
    }
  }, [chosen, pathname, router, search]);

  return null;
}
