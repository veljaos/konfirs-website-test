import { headers } from 'next/headers';
import { payloadClient } from '@/lib/payload/client';
import { isLocale, DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { search } from '@/lib/search/query';
import { siteFromHost } from '@/lib/site';

/**
 * Typeahead: what the search would find, while somebody is still typing.
 *
 * It is the same backend as the results page, with a smaller limit and the
 * second "did you mean" query turned off: a suggestion list that costs two
 * round trips per keystroke is a suggestion list that arrives late.
 *
 * Nothing is logged here. A half-typed word is not a question, and counting
 * it would drown the real ones in the admin.
 */
export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const term = (url.searchParams.get('q') ?? '').trim();
  if (term.length < 2) return Response.json({ hits: [] });

  const locale = url.searchParams.get('locale') ?? '';
  const headerList = await headers();
  const site = siteFromHost(headerList.get('host'));

  const payload = await payloadClient();
  const answer = await search(payload, term, {
    site,
    locale: isLocale(locale) ? locale : DEFAULT_LOCALE,
    limit: 8,
    suggest: false,
  });

  return Response.json({
    hits: answer.hits.map((hit) => ({
      title: hit.title,
      heading: hit.heading ?? '',
      kind: hit.kind,
      site: hit.site,
      path: hit.path,
      access: hit.access,
    })),
  });
}

export const dynamic = 'force-dynamic';
