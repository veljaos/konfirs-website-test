import { headers } from 'next/headers';
import { confirmNewsletter } from '@/lib/newsletter/subscription';
import { track } from '@/lib/events/track';
import { localePath } from '@/lib/i18n/paths';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { siteFromHost, siteOrigin } from '@/lib/site';

/**
 * The second half of the double opt-in: the link in the confirmation e-mail.
 *
 * It lives outside the (sites) tree because the proxy leaves a path with a
 * file extension alone and because a link in an e-mail must work whichever
 * host it was sent from; the host header decides which site the reader lands
 * back on.
 */
export const dynamic = 'force-dynamic';

export async function GET(request: Request): Promise<Response> {
  const headerList = await headers();
  const site = siteFromHost(headerList.get('host'));
  const url = new URL(request.url);
  const email = (url.searchParams.get('email') ?? '').trim().toLowerCase();
  const token = url.searchParams.get('token') ?? '';

  const outcome = await confirmNewsletter(email, token);

  if (outcome !== 'unknown') {
    await track({
      kind: 'newsletter_confirmed',
      site,
      meta: { already: outcome === 'already' },
    }).catch(() => undefined);
  }

  const state = outcome === 'unknown' ? 'nije-uspelo' : 'potvrdjeno';
  return Response.redirect(
    `${siteOrigin(site)}${localePath('/bilten/potvrda', DEFAULT_LOCALE)}?stanje=${state}`,
    303,
  );
}
