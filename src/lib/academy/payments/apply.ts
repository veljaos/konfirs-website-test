import { payloadClient } from '@/lib/payload/client';
import { createSeats } from '../enrol';
import { chargedAmount, type PaymentOutcome } from './provider';

export { chargedAmount };

/**
 * What a payment does to an order.
 *
 * Written once, used by the callback and by nothing else that grants access.
 * Two rules, and both exist because gateways send the same callback twice:
 *
 *  - It is **idempotent**. An order that is already paid stays paid, keeps
 *    its first reference and its first time, and the seats are not made a
 *    second time.
 *  - It **checks the amount**. A callback that says a smaller sum was taken
 *    than the order asks for does not pay the order. The gateway's own words
 *    are kept either way.
 */

export type ApplyResult =
  | { ok: true; changed: boolean; status: 'paid' | 'refused' | 'cancelled' }
  | { ok: false; reason: 'unknown-order' | 'amount' };

interface OrderRow {
  id: number | string;
  status?: string;
  amount?: number | null;
  paymentStatus?: string | null;
  providerRef?: string | null;
  providerEvents?: { at?: string; status?: string; reference?: string; raw?: unknown }[] | null;
  seatsCreated?: boolean | null;
  kind?: string | null;
}

export async function applyPayment(
  outcome: PaymentOutcome,
  options?: { vatRate?: number },
): Promise<ApplyResult> {
  const payload = await payloadClient();
  const orderId = Number(outcome.orderId);
  if (!Number.isInteger(orderId)) return { ok: false, reason: 'unknown-order' };

  const order = (await payload
    .findByID({ collection: 'orders', id: orderId, depth: 0, overrideAccess: true })
    .catch(() => null)) as OrderRow | null;
  if (!order) return { ok: false, reason: 'unknown-order' };

  const events = [
    ...(order.providerEvents ?? []),
    {
      at: new Date().toISOString(),
      status: outcome.status,
      reference: outcome.reference,
      raw: outcome.raw,
    },
  ].slice(-50);

  const paying = outcome.status === 'authorised' || outcome.status === 'captured';

  if (paying) {
    const expected = chargedAmount(order, options?.vatRate ?? 0.2);
    if (expected > 0 && outcome.amount > 0 && outcome.amount < expected) {
      await payload.update({
        collection: 'orders',
        id: orderId,
        data: { providerEvents: events, paymentStatus: 'refused' },
        overrideAccess: true,
      });
      return { ok: false, reason: 'amount' };
    }
  }

  // Already paid: record that the callback came again, change nothing else.
  if (order.status === 'paid') {
    await payload.update({
      collection: 'orders',
      id: orderId,
      data: { providerEvents: events },
      overrideAccess: true,
    });
    return { ok: true, changed: false, status: 'paid' };
  }

  if (!paying) {
    await payload.update({
      collection: 'orders',
      id: orderId,
      data: {
        providerEvents: events,
        paymentStatus: outcome.status === 'cancelled' ? 'cancelled' : 'refused',
      },
      overrideAccess: true,
    });
    return {
      ok: true,
      changed: true,
      status: outcome.status === 'cancelled' ? 'cancelled' : 'refused',
    };
  }

  await payload.update({
    collection: 'orders',
    id: orderId,
    data: {
      status: 'paid',
      paidAt: new Date().toISOString(),
      method: 'card',
      paymentStatus: 'captured',
      providerRef: order.providerRef || outcome.reference,
      providerEvents: events,
    },
    overrideAccess: true,
  });

  // The seats are made here as well as by the order hook, and both are
  // guarded by `seatsCreated`, so a card payment and a hand-marked payment
  // end in exactly the same place.
  if (order.kind === 'course') await createSeats(orderId);

  return { ok: true, changed: true, status: 'paid' };
}
