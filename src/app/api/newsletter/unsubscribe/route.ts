import { headers } from 'next/headers';
import { cancelNewsletter } from '@/lib/newsletter/subscription';
import { track } from '@/lib/events/track';
import { localePath } from '@/lib/i18n/paths';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { siteFromHost, siteOrigin } from '@/lib/site';

/**
 * One click, as the footer promises.
 *
 * GET is what a reader clicking a link in a message does; POST is what a mail
 * client does on its own when it sees a List-Unsubscribe-Post header. Both end
 * the subscription, because making somebody sign in to leave a mailing list is
 * not one click.
 */
export const dynamic = 'force-dynamic';

async function cancel(request: Request): Promise<string> {
  const url = new URL(request.url);
  const email = (url.searchParams.get('email') ?? '').trim().toLowerCase();
  const token = url.searchParams.get('token') ?? '';
  const outcome = await cancelNewsletter(email, token);
  return outcome === 'unsubscribed' ? 'odjava' : 'nije-uspelo';
}

export async function GET(request: Request): Promise<Response> {
  const headerList = await headers();
  const site = siteFromHost(headerList.get('host'));
  const state = await cancel(request);

  if (state === 'odjava') {
    await track({ kind: 'newsletter_unsubscribed', site }).catch(() => undefined);
  }

  return Response.redirect(
    `${siteOrigin(site)}${localePath('/bilten/potvrda', DEFAULT_LOCALE)}?stanje=${state}`,
    303,
  );
}

export async function POST(request: Request): Promise<Response> {
  const headerList = await headers();
  const site = siteFromHost(headerList.get('host'));
  const state = await cancel(request);

  if (state === 'odjava') {
    await track({ kind: 'newsletter_unsubscribed', site }).catch(() => undefined);
  }

  // A mail client is not a reader: it wants a status, not a page.
  return new Response(null, { status: state === 'odjava' ? 204 : 400 });
}
