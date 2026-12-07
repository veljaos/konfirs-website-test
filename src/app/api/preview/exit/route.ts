import { draftMode, headers } from 'next/headers';
import { siteFromHost, siteOrigin } from '@/lib/site';

/** Leaves preview and returns to the ordinary, published site. */
export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  (await draftMode()).disable();

  const headerList = await headers();
  const site = siteFromHost(headerList.get('host'));
  const asked = new URL(request.url).searchParams.get('to') ?? '/';
  // Only a path on this host: a redirect that takes a whole address from a
  // query string is a way to send people anywhere.
  const path = asked.startsWith('/') && !asked.startsWith('//') ? asked : '/';

  return Response.redirect(`${siteOrigin(site)}${path}`, 307);
}
