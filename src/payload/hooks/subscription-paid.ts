import type { BasePayload, CollectionAfterChangeHook, PayloadRequest } from 'payload';
import { gateOfOrder } from '@/lib/commerce/withdrawal/purchase';
import { addDays, calendarDay, dayStart, today, type Day } from '@/lib/time/day';

type Row = Record<string, unknown>;

/** The last day of a period that begins on a day: a year from 1 March ends on the last of February. */
export function lastDay(from: Day, period: unknown): Day | null {
  if (period !== 'month' && period !== 'year') return null;
  const [year = 0, month = 1, day = 1] = from.split('-').map(Number);
  const months = month - 1 + (period === 'year' ? 12 : 1);
  const y = year + Math.floor(months / 12);
  const m = (months % 12) + 1;
  // 31 January and a month is the last day of February, not the third of March.
  const longest = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const pad = (value: number) => String(value).padStart(2, '0');
  return addDays(`${String(y)}-${pad(m)}-${pad(Math.min(day, longest))}`, -1);
}

/**
 * Marking a subscription's order paid switches the subscription on.
 *
 * From today, or from the day after the one that still runs, so that whoever
 * renews early loses nothing. Dates somebody typed are left as they are.
 * Like the seats of a training, a failure here never stops the payment from
 * being recorded.
 */
export const subscriptionPaid: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  const order = doc as Row;
  if ((order.kind ?? 'subscription') !== 'subscription' || order.status !== 'paid') return doc;
  if ((previousDoc as Row | undefined)?.status === 'paid') return doc;
  try {
    await openSubscription(req.payload, order, req);
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'The subscription was not switched on' });
  }
  return doc;
};

/** Switch on what a paid order bought, unless a private buyer has to wait. */
export async function openSubscription(
  payload: BasePayload,
  order: Row,
  req?: PayloadRequest,
): Promise<boolean> {
  if (order.status !== 'paid' || gateOfOrder(order).state !== 'open') return false;
  const how = { depth: 0, overrideAccess: true, req } as const;
  const { docs } = await payload.find({
    collection: 'subscriptions',
    where: { and: [{ order: { equals: order.id } }, { status: { equals: 'pending' } }] },
    limit: 1,
    ...how,
  });
  const mine = docs[0] as unknown as Row | undefined;
  if (!mine) return false;
  const running = await payload.find({
    collection: 'subscriptions',
    where: {
      and: [
        { user: { equals: mine.user } },
        { plan: { equals: mine.plan } },
        { status: { equals: 'active' } },
        { validUntil: { greater_than_equal: dayStart(today()).toISOString() } },
      ],
    },
    sort: '-validUntil',
    limit: 1,
    ...how,
  });
  const until = (running.docs[0] as { validUntil?: string } | undefined)?.validUntil;
  const from = mine.validFrom
    ? calendarDay(mine.validFrom as string)
    : until
      ? addDays(calendarDay(until), 1)
      : today();
  const end = lastDay(from, (order.line as Row | undefined)?.period);
  await payload.update({
    collection: 'subscriptions',
    id: mine.id as number,
    data: {
      status: 'active',
      validFrom: dayStart(from).toISOString(),
      ...(mine.validUntil || !end ? {} : { validUntil: dayStart(end).toISOString() }),
    },
    ...how,
  });
  return true;
}
