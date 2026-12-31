import type { BasePayload } from 'payload';
import { createSeats } from '@/lib/academy/enrol';
import { deliver } from '@/lib/email/transport';
import { purchaseOpenEmail } from '@/lib/email/templates';
import { formatDay } from '@/lib/i18n/format';
import { refId } from '@/lib/payload/ids';
import { siteOrigin } from '@/lib/site';
import { openSubscription } from '@/payload/hooks/subscription-paid';
import { sendContract } from './contract';
import { gateOfOrder } from './purchase';

type Row = Record<string, unknown> & { id: number };

/** From when a paid purchase is open, for the mail that says the money came. */
export function opensLine(order: Record<string, unknown>): string | null {
  const gate = gateOfOrder(order);
  if (gate.state === 'open') return null;
  return gate.state === 'term'
    ? `Pristup otvaramo ${formatDay(gate.opensOn)}, kada istekne rok za odustanak.`
    : 'Pristup otvaramo čim Vam pošaljemo ugovor.';
}

/**
 * The purchases of private buyers that still wait for something: a contract
 * that has not gone, or a term that has just run out.
 *
 * Runs every few minutes. Everything in it can be done twice without harm.
 */
export async function openPurchases(
  payload: BasePayload,
): Promise<{ sent: number; opened: number; failed: number }> {
  const out = { sent: 0, opened: 0, failed: 0 };
  const waiting = await payload.find({
    collection: 'orders',
    where: {
      and: [
        { 'right.applies': { equals: true } },
        { 'right.contractSentAt': { exists: false } },
        { status: { not_equals: 'cancelled' } },
      ],
    },
    limit: 50,
    depth: 0,
    overrideAccess: true,
  });
  for (const order of waiting.docs as unknown as Row[]) {
    if ((await sendContract(payload, order.id)).ok) out.sent += 1;
    else out.failed += 1;
  }

  // The seats say whether a training is open, the subscription whether a plan is.
  const [trainings, pending] = await Promise.all([
    payload.find({
      collection: 'orders',
      where: {
        and: [
          { 'right.applies': { equals: true } },
          { status: { equals: 'paid' } },
          { kind: { in: ['course', 'bundle'] } },
          { seatsCreated: { not_equals: true } },
        ],
      },
      limit: 100,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'subscriptions',
      where: {
        and: [
          { status: { equals: 'pending' } },
          { 'order.status': { equals: 'paid' } },
          { 'order.right.applies': { equals: true } },
        ],
      },
      limit: 100,
      depth: 1,
      overrideAccess: true,
    }),
  ]);
  const paid = [
    ...(trainings.docs as unknown as Row[]),
    ...(pending.docs as unknown as { order: Row }[]).map((one) => one.order),
  ];
  for (const order of paid) {
    if (gateOfOrder(order).state !== 'open') continue;
    try {
      const opened =
        order.kind === 'subscription'
          ? await openSubscription(payload, order)
          : (await createSeats(order.id)).created > 0;
      if (!opened) continue;
      out.opened += 1;
      await tell(payload, order);
    } catch (error) {
      out.failed += 1;
      payload.logger.error({ err: error, msg: `Order ${String(order.id)} did not open` });
    }
  }
  return out;
}

async function tell(payload: BasePayload, order: Row): Promise<void> {
  const user = (await payload.findByID({
    collection: 'users',
    id: refId(order.user),
    depth: 0,
    overrideAccess: true,
  })) as unknown as { email?: string };
  if (!user.email) return;
  const line = (order.line ?? {}) as { title?: string | null };
  const message = purchaseOpenEmail({
    title: line.title ?? 'Vaša kupovina',
    url: `${siteOrigin(order.kind === 'subscription' ? 'www' : 'akademija')}/nalog`,
  });
  await deliver({ to: user.email, ...message, tag: 'otvoreno' });
}
