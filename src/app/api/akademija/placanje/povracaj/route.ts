import { currentViewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { paymentProvider } from '@/lib/academy/payments';
import { chargedAmount } from '@/lib/academy/payments/apply';

/**
 * A refund, from the admin.
 *
 * Only an administrator, only an order that was actually paid by card, and
 * never more than was taken. The gateway is asked first and the order is
 * marked only if it says yes, because an order marked refunded while the
 * money sat still is worse than no refund at all.
 */
export async function POST(request: Request): Promise<Response> {
  const viewer = await currentViewer();
  if (!viewer?.roles.includes('admin')) return new Response('Not found', { status: 404 });

  const provider = paymentProvider();
  if (!provider)
    return Response.json(
      { ok: false, error: 'No payment provider is configured.' },
      { status: 409 },
    );

  const body = (await request.json().catch(() => null)) as {
    order?: unknown;
    amount?: unknown;
    reason?: unknown;
  } | null;
  const orderId = Number(body?.order);
  if (!Number.isInteger(orderId)) return Response.json({ ok: false }, { status: 400 });

  const payload = await payloadClient();
  const order = (await payload
    .findByID({ collection: 'orders', id: orderId, depth: 0, overrideAccess: true })
    .catch(() => null)) as Record<string, unknown> | null;

  if (!order) return Response.json({ ok: false }, { status: 404 });
  if (order.status !== 'paid' || order.method !== 'card') {
    return Response.json({ ok: false, error: 'That order was not paid by card.' }, { status: 409 });
  }

  const paid = chargedAmount(order as { amount?: number });
  const already = Number(order.refundedAmount ?? 0);
  const asked = Number(body?.amount ?? paid - already);
  if (!(asked > 0) || already + asked > paid) {
    return Response.json({ ok: false, error: 'That is more than was paid.' }, { status: 400 });
  }

  const reference = String(order.providerRef ?? '');
  const result = await provider.refund({
    reference,
    amount: asked,
    reason: typeof body?.reason === 'string' ? body.reason : undefined,
  });
  if (!result.ok) {
    return Response.json({ ok: false, error: 'The gateway refused the refund.' }, { status: 502 });
  }

  const refunded = already + asked;
  await payload.update({
    collection: 'orders',
    id: orderId,
    data: {
      refundedAmount: refunded,
      refundedAt: new Date().toISOString(),
      ...(refunded >= paid ? { paymentStatus: 'refunded', status: 'cancelled' } : {}),
      providerEvents: [
        ...((order.providerEvents as unknown[]) ?? []),
        {
          at: new Date().toISOString(),
          status: 'refunded',
          reference: result.reference,
          raw: { amount: asked, by: viewer.email },
        },
      ].slice(-50),
    },
    overrideAccess: true,
  });

  return Response.json({ ok: true, refunded });
}
