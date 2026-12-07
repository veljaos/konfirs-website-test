import { headers } from 'next/headers';
import { payloadClient } from '@/lib/payload/client';
import { sitemapEntries, sitemapXml } from '@/lib/seo/sitemap';
import { siteFromHost } from '@/lib/site';

/**
 * One sitemap per host, built from the routes that host serves and the
 * documents that belong to it. The proxy lets `/sitemap.xml` through
 * unrewritten, so the host is read here.
 */
export const dynamic = 'force-dynamic';

export async function GET(): Promise<Response> {
  const headerList = await headers();
  const site = siteFromHost(headerList.get('host'));
  const payload = await payloadClient();
  const entries = await sitemapEntries(payload, site);

  return new Response(sitemapXml(entries, site), {
    headers: {
      'content-type': 'application/xml; charset=utf-8',
      'cache-control': 'public, max-age=0, s-maxage=3600',
    },
  });
}
