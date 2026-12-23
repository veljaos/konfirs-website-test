import { payloadClient } from '@/lib/payload/client';
import { confirmWait, programPath } from '@/lib/programs-waitlist';
import { localePath } from '@/lib/i18n/paths';
import { siteOrigin } from '@/lib/site';

export const dynamic = 'force-dynamic';

/** The link in "Potvrdite imejl adresu". It lands back on the program's page. */
export async function GET(request: Request): Promise<Response> {
  const query = new URL(request.url).searchParams;
  const slug = query.get('program') ?? '';
  const { outcome, locale, found } = await confirmWait(await payloadClient(), {
    slug,
    email: query.get('email') ?? '',
    token: query.get('token') ?? '',
  });

  const state = { confirmed: '?prijava=potvrdjena', ready: '', unknown: '?prijava=nije-uspela' };
  const path = found ? programPath(slug, locale) + state[outcome] : localePath('/programi', locale);
  return Response.redirect(`${siteOrigin('www')}${path}`, 303);
}
