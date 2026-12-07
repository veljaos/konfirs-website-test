import { headers } from 'next/headers';
import { siteOrigin, siteFromHost } from '@/lib/site';

/**
 * What a crawler may read. The members' area, the admin, the API and the
 * preview are closed; everything else is open, and the sitemap is named so a
 * crawler does not have to guess.
 *
 * The rules are the same on every host; only the sitemap's address differs,
 * which is why this is generated rather than a file in `public`.
 */
export const dynamic = 'force-dynamic';

const CLOSED = ['/admin', '/api/', '/nalog', '/_next/', '/preview'];

export async function GET(): Promise<Response> {
  const headerList = await headers();
  const site = siteFromHost(headerList.get('host'));

  const body = [
    'User-agent: *',
    ...CLOSED.map((path) => `Disallow: ${path}`),
    'Allow: /',
    '',
    `Sitemap: ${siteOrigin(site)}/sitemap.xml`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=0, s-maxage=3600',
    },
  });
}
