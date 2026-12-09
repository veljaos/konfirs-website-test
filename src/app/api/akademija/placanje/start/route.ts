import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { chargedAmount } from '@/lib/academy/payments/apply';
import { paymentProvider } from '@/lib/academy/payments';
import { siteOrigin } from '@/lib/site';

/**
 * Start a card payment for an order.
 *
 * The sum is read from the order, never from the request: a page that could
 * name its own price is a page somebody will name a price on. The holder is
 * sent to the gateway, and nothing about the order changes yet, because
 * starting a payment is not paying.
 */
export async function POST(request: Request): Promise<Response> {
  const provider = paymentProvider();
  if (!provider) return Response.json({ ok: false, reason: 'cardLater' }, { status: 409 });

  const viewer = await currentViewer();
  if (!viewer) return Response.json({ ok: false, reason: 'signInFirst' }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { order?: unknown } | null;
  const orderId = Number(body?.order);
  if (!Number.isInteger(orderId)) return Response.json({ ok: false }, { status: 400 });

  const payload = await payloadClient();
  const order = (await payload
    .findByID({ collection: 'orders', id: orderId, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;

  if (!order || relationId(order.user) !== viewer.id) {
    return Response.json({ ok: false }, { status: 404 });
  }
  if (order.status === 'paid') {
    return Response.json({ ok: false, reason: 'orderPaid' }, { status: 409 });
  }

  const origin = siteOrigin('akademija');
  const started = await provider.start({
    orderId: String(orderId),
    amount: chargedAmount(order as { amount?: number }),
    currency: 'RSD',
    description: `Konfirs Akademija, predračun ${String(order.proformaNumber ?? orderId)}`,
    returnUrl: `${origin}/api/akademija/placanje/povratak`,
    callbackUrl: `${origin}/api/akademija/placanje/callback`,
    buyer: { name: viewer.name, email: viewer.email },
  });

  await payload.update({
    collection: 'orders',
    id: orderId,
    data: {
      method: 'card',
      provider: provider.name,
      providerRef: started.reference,
      paymentStatus: 'pending',
    },
    overrideAccess: true,
  });

  return Response.json({ ok: true, redirect: started.redirectUrl });
}
