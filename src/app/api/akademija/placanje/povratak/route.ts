import { redirect } from 'next/navigation';
import { paymentProvider } from '@/lib/academy/payments';
import { payloadClient } from '@/lib/payload/client';
import { localePath } from '@/lib/i18n/paths';
import { requestContext } from '@/lib/request-context';

/**
 * Where the card holder lands after 3-D Secure.
 *
 * It grants nothing. It reads the query string only to decide which page to
 * show, then looks the order up and reports what the order actually says,
 * which may still be "waiting" for a second or two until the gateway's
 * callback arrives. Telling somebody they have paid because their browser
 * said so is how a site gives things away.
 */
export async function GET(request: Request): Promise<Response> {
  const provider = paymentProvider();
  const { locale } = await requestContext();
  if (!provider) redirect(localePath('/nalog/obuke', locale));

  const outcome = await provider.readReturn(new URL(request.url));
  const orderId = Number(outcome.orderId);

  if (!Number.isInteger(orderId)) redirect(localePath('/nalog/obuke', locale));

  const payload = await payloadClient();
  const order = (await payload
    .findByID({ collection: 'orders', id: orderId, depth: 0, overrideAccess: true })
    .catch(() => null)) as { status?: string; proformaNumber?: string } | null;

  const paid = order?.status === 'paid';
  const target = order?.proformaNumber
    ? `/nalog/predracun/${order.proformaNumber}?placanje=${paid ? 'uspelo' : 'ceka'}`
    : '/nalog/obuke';

  redirect(localePath(target, locale));
}
