import type { Payload, PayloadRequest } from 'payload';
import type { SiteKey } from '@/lib/site';

/**
 * A published page that changes its address leaves a redirect behind.
 *
 * The rows are the ones in Admin → Preusmerenja, so an editor sees what was
 * done and can undo it. Two rules keep the list honest. A chain is collapsed
 * as it is made: A to B and then B to C becomes A to C and B to C, because
 * every extra hop is a reader waiting. And an address that is a page again
 * redirects nowhere: moving back takes the old row away.
 */
export interface Move {
  from: string;
  to: string;
}

export async function recordMoves(
  payload: Payload,
  site: SiteKey,
  moves: Move[],
  req?: PayloadRequest,
): Promise<void> {
  const how = { overrideAccess: true, ...(req ? { req } : {}) } as const;
  for (const { from, to } of moves) {
    if (from === to) continue;
    const here = { site: { equals: site } };
    await payload.delete({
      collection: 'redirects',
      where: { and: [here, { from: { in: [from, to] } }] },
      ...how,
    });
    await payload.update({
      collection: 'redirects',
      where: { and: [here, { to: { equals: from } }] },
      data: { to },
      ...how,
    });
    await payload.create({
      collection: 'redirects',
      data: { site, from, to, permanent: true, source: 'moved' },
      ...how,
    });
  }
}

export interface RedirectRow {
  from: string;
  to: string;
  permanent: boolean;
}

/** Where an address ends up, following rows somebody typed by hand as well. */
export function follow(rows: RedirectRow[], path: string): RedirectRow | null {
  const seen = new Set([path]);
  let at = path;
  let permanent = true;
  for (;;) {
    const row = rows.find((one) => clean(one.from) === clean(at));
    // Only a path of ours, never an address somebody typed into a field: a
    // redirect to another site is an open redirect with a nicer name.
    if (!row || !row.to.startsWith('/') || row.to.startsWith('//')) break;
    if (seen.has(row.to)) return null;
    seen.add(row.to);
    at = row.to;
    permanent &&= row.permanent;
  }
  return at === path ? null : { from: path, to: at, permanent };
}

const clean = (path: string): string => (path.length > 1 ? path.replace(/\/+$/, '') : path);
