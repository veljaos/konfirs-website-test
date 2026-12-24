import { headers } from 'next/headers';
import { siteFromHost, siteOrigin } from '@/lib/site';

/** Where the feed used to be. A reader somebody set up once keeps working. */
export async function GET(): Promise<Response> {
  const site = siteFromHost((await headers()).get('host'));
  return new Response(null, {
    status: 308,
    headers: { location: `${siteOrigin(site)}/feed.xml` },
  });
}
