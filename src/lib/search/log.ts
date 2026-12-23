import type { Payload } from 'payload';
import { fold } from './serbian';

/**
 * What people search for, and whether they found it.
 *
 * This is the one place on the site that keeps a record of something a
 * visitor typed, so it is worth being exact about what is kept and why.
 *
 * Kept: the words, the same words folded so that two spellings of one
 * question count as one, how many answers came back and whether any of them
 * was about it, which answer was
 * opened and where in the list it was, and the host. That is what makes
 * "Šta ljudi traže" useful: the questions that find nothing are the gaps in
 * the content, and the questions that find plenty and are never clicked are
 * the ones ranking gets wrong.
 *
 * Not kept, ever: the address the request came from, the account, the
 * browser, the time of day beyond the row's own timestamp. There is no
 * identifier of any kind, which is why this needs no consent and cannot be
 * turned into a profile. A job deletes a row once it is older than the
 * retention period in the settings.
 *
 * It never throws and never blocks: a search that fails to be written down
 * is still a search that was answered.
 */

export interface LoggedSearch {
  query: string;
  results: number;
  /** The page said "Nemamo tekst baš o tome." */
  noAnswer: boolean;
  site: string;
  locale: string;
}

export async function logSearch(payload: Payload, entry: LoggedSearch): Promise<string | null> {
  const query = entry.query.trim().slice(0, 200);
  if (query.length < 2) return null;

  try {
    const created = await payload.create({
      collection: 'searchQueries' as never,
      data: {
        query,
        normalized: fold(query),
        results: entry.results,
        noAnswer: entry.noAnswer,
        site: entry.site,
        locale: entry.locale,
      } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
    return String((created as { id?: unknown }).id ?? '');
  } catch {
    return null;
  }
}

/** Which result was opened, written onto the row the search made. */
export async function logClick(
  payload: Payload,
  id: string,
  click: { path: string; position: number; kind: string },
): Promise<void> {
  try {
    await payload.update({
      collection: 'searchQueries' as never,
      id,
      data: {
        clickedPath: click.path.slice(0, 300),
        clickedPosition: click.position,
        clickedKind: click.kind.slice(0, 40),
      } as never,
      overrideAccess: true,
      context: { skipRevalidate: true },
    });
  } catch {
    // A click nobody wrote down is a click. It is not worth an error.
  }
}

export interface QueryReport {
  query: string;
  times: number;
  /** How often it found nothing at all. */
  empty: number;
  /** How often the reader was told that we have no text about it. */
  noAnswer: number;
  /** How often somebody opened a result. */
  clicks: number;
  /** The one most often opened, where there is one. */
  opened: string | null;
}

/**
 * The three lists the admin page shows, out of one read: what is asked most,
 * what finds nothing, and what finds plenty and is never opened.
 */
export async function queryReport(payload: Payload, days = 90): Promise<QueryReport[]> {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  const found = await payload
    .find({
      collection: 'searchQueries' as never,
      where: { createdAt: { greater_than: since } } as never,
      limit: 5000,
      sort: '-createdAt',
      depth: 0,
      overrideAccess: true,
      pagination: false,
    })
    .catch(() => null);
  if (!found) return [];

  const rows = new Map<string, QueryReport & { opens: Map<string, number> }>();
  for (const raw of found.docs) {
    const row = raw as Record<string, unknown>;
    const key = String(row.normalized ?? row.query ?? '');
    if (!key) continue;
    const entry = rows.get(key) ?? {
      query: String(row.query ?? key),
      times: 0,
      empty: 0,
      noAnswer: 0,
      clicks: 0,
      opened: null,
      opens: new Map<string, number>(),
    };
    entry.times += 1;
    if (Number(row.results ?? 0) === 0) entry.empty += 1;
    if (row.noAnswer === true) entry.noAnswer += 1;
    const path = typeof row.clickedPath === 'string' ? row.clickedPath : '';
    if (path) {
      entry.clicks += 1;
      entry.opens.set(path, (entry.opens.get(path) ?? 0) + 1);
    }
    rows.set(key, entry);
  }

  return [...rows.values()]
    .map((entry) => ({
      query: entry.query,
      times: entry.times,
      empty: entry.empty,
      noAnswer: entry.noAnswer,
      clicks: entry.clicks,
      opened: [...entry.opens].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null,
    }))
    .sort((a, b) => b.times - a.times);
}
