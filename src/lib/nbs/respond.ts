import { createHash } from 'node:crypto';

import { payloadClient } from '@/lib/payload/client';

import {
  CONTENT_TYPE,
  filterList,
  parseFeedQuery,
  render,
  type Feed,
  type FeedFormat,
} from './feed';
import { latestList, listInForce, listsBetween, type StoredList } from './store';
import { today } from '@/lib/time/day';

/**
 * The feed's one request handler, behind three addresses that differ only in
 * the extension.
 *
 * Everything a caller on the other side needs in order to trust the answer
 * is in the headers: an `etag` and a `last-modified` so a nightly job can
 * ask again cheaply and be told nothing has changed, a `cache-control` that
 * is long for a day in the past (a published list does not change again) and
 * short for today's (the bank can still correct it), and
 * `access-control-allow-origin: *`, because a spreadsheet add-in or a page
 * on somebody else's intranet is as legitimate a caller as a server is.
 *
 * It is `noindex`: this is data, not a page, and two addresses for the same
 * figures would compete with the page that explains them.
 */

const CORS: Record<string, string> = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, HEAD, OPTIONS',
  'access-control-allow-headers': 'content-type, if-none-match',
  'access-control-expose-headers': 'etag, last-modified',
  'access-control-max-age': '86400',
};

function fail(status: number, message: string): Response {
  return Response.json(
    { error: message },
    {
      status,
      headers: { ...CORS, 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
    },
  );
}

export function feedPreflight(): Response {
  return new Response(null, { status: 204, headers: CORS });
}

export async function serveFeed(request: Request, format: FeedFormat): Promise<Response> {
  const url = new URL(request.url);
  const now = today();
  const parsed = parseFeedQuery(url.searchParams, now);
  if (!parsed.ok) return fail(400, parsed.error);
  const query = parsed.query;

  const payload = await payloadClient();

  let lists: StoredList[];
  if (query.from !== null && query.to !== null) {
    lists = await listsBetween(payload, query.from, query.to, query.listType);
  } else if (query.date !== null) {
    const one = await listInForce(payload, query.date, query.listType);
    lists = one ? [one] : [];
  } else {
    const one = await latestList(payload, query.listType);
    lists = one ? [one] : [];
  }

  if (lists.length === 0) {
    return fail(
      404,
      query.date === null && query.from === null
        ? 'Još nema nijedne kursne liste. Lista se preuzima od Narodne banke Srbije svakog radnog dana.'
        : 'Za traženi datum nema kursne liste.',
    );
  }

  const filtered = lists.map((list) => filterList(list, query.currencies));
  if (query.currencies.length > 0 && filtered.every((list) => list.rates.length === 0)) {
    return fail(404, `Na listi nema valute: ${query.currencies.join(', ')}.`);
  }

  const feed: Feed = { requested: query.date ?? query.from, lists: filtered };
  const body = render(format, feed, query);

  const newest = filtered[filtered.length - 1];
  const etag = `"${createHash('sha1').update(body).digest('hex').slice(0, 32)}"`;
  const headers = new Headers({
    ...CORS,
    'content-type': CONTENT_TYPE[format],
    'cache-control': cacheControl(query.date, query.to, now),
    'x-robots-tag': 'noindex',
    etag,
    'last-modified': new Date(newest?.fetchedAt ?? Date.now()).toUTCString(),
    'x-exchange-rate-date': newest?.date ?? '',
  });

  if (request.headers.get('if-none-match') === etag) {
    return new Response(null, { status: 304, headers });
  }

  return new Response(body, { headers });
}

/**
 * A list that is already in the past is finished and may be held for a day;
 * today's can still be corrected, so it is held a quarter of an hour. Both
 * may be served stale while a new copy is fetched, so a slow database never
 * becomes a slow import.
 */
function cacheControl(date: string | null, to: string | null, today: string): string {
  const newest = to ?? date;
  if (newest !== null && newest < today) {
    return 'public, max-age=86400, stale-while-revalidate=604800';
  }
  return 'public, max-age=900, stale-while-revalidate=3600';
}
