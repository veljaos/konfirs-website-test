import { paymentProvider } from '@/lib/academy/payments';
import { applyPayment } from '@/lib/academy/payments/apply';

/**
 * The message that counts.
 *
 * A card holder coming back to the site proves nothing: they can close the
 * tab, or arrive with a query string they typed themselves. The gateway's
 * own server-to-server call is what grants access, so this is the only route
 * that marks an order paid, and the adapter checks the gateway's signature
 * before this ever sees it.
 *
 * Gateways repeat a callback when they do not hear a clean answer, so this
 * answers 200 for a callback it has already applied, and `applyPayment`
 * makes sure the second one changes nothing.
 */
export async function POST(request: Request): Promise<Response> {
  const provider = paymentProvider();
  if (!provider) return new Response('Not found', { status: 404 });

  let outcome;
  try {
    outcome = await provider.readCallback(request);
  } catch (error) {
    // A callback that does not check out is not ours.
    console.warn('A payment callback was refused', error);
    return new Response('Refused', { status: 400 });
  }

  const result = await applyPayment(outcome);
  if (!result.ok) {
    return Response.json({ ok: false, reason: result.reason }, { status: 409 });
  }
  return Response.json({ ok: true, status: result.status, changed: result.changed });
}
