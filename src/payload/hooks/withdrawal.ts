import type {
  BasePayload,
  CollectionAfterChangeHook,
  CollectionBeforeChangeHook,
  PayloadRequest,
} from 'payload';
import { moneyReturnedEmail } from '@/lib/email/templates';
import { deliver } from '@/lib/email/transport';
import { calculate, explain } from '@/lib/commerce/withdrawal/statement';
import { dayAsDate, fillText, wordsFor } from '@/lib/commerce/withdrawal/purchase';
import { withdrawalSettings } from '@/lib/commerce/withdrawal/settings';
import { formatDay, formatMoney } from '@/lib/i18n/format';
import { relationId } from '@/lib/payload/ids';
import { addDays, calendarDay } from '@/lib/time/day';
import type { BillingDetails } from '@/payload/globals/billing';

type Row = Record<string, unknown>;

const orderOf = async (payload: BasePayload, value: unknown, req?: PayloadRequest) => {
  const id = relationId(value);
  if (id === null) return null;
  return (await payload
    .findByID({ collection: 'orders', id, depth: 0, overrideAccess: true, req })
    .catch(() => null)) as unknown as Row | null;
};

/** The sum is worked out once, when the order is known, and then left alone. */
export const withdrawalCalculated: CollectionBeforeChangeHook = async ({
  data,
  originalDoc,
  req,
}) => {
  const next = { ...(originalDoc as Row | undefined), ...(data as Row) };
  const was = originalDoc as Row | undefined;
  const settings = await withdrawalSettings('sr', { payload: req.payload, req });
  const out = data as Row;

  const stated = new Date(String(next.statedAt ?? new Date().toISOString()));
  out.returnBy = dayAsDate(addDays(calendarDay(stated), settings.returnDays));

  const order = await orderOf(req.payload, next.order, req);
  if (!order) return { ...out, state: 'unmatched' };

  const same =
    was !== undefined &&
    relationId(was.order) === relationId(next.order) &&
    calendarDay(String(was.statedAt)) === calendarDay(stated);
  if (!same) {
    const refund = await calculate(req.payload, order, stated, req);
    const paid = order.status === 'paid';
    out.user = relationId(order.user);
    out.explanation = paid ? explain(refund) : 'Porudžbina nije plaćena, pa je samo otkazana.';
    out.calculated = refund.back;
    // A sum somebody has already changed by hand stays theirs.
    if (was?.amount === undefined || was.amount === null || was.amount === was.calculated) {
      out.amount = refund.back;
    }
  }
  const amount = Number(out.amount ?? next.amount ?? 0);
  out.state = next.returnedOn ? 'returned' : amount > 0 ? 'open' : 'nothing';
  return out;
};

/**
 * What follows: the purchase closes when the statement arrives, and the
 * buyer hears when the money has gone back.
 */
export const withdrawalDone: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  const row = doc as Row;
  const was = (previousDoc ?? {}) as Row;
  const order = await orderOf(req.payload, row.order, req);
  if (!order) return doc;

  if (relationId(was.order) === null) await close(req, order, Number(row.calculated ?? 0));

  if (row.returnedOn && !was.returnedOn) {
    // Money given back where the law asked for none closes the purchase too.
    if (Number(row.calculated ?? 0) <= 0) await close(req, order, Number(row.amount ?? 0));
    await req.payload.update({
      collection: 'orders',
      id: order.id as number,
      data: {
        status: 'cancelled',
        refundedAt: dayAsDate(calendarDay(String(row.returnedOn))),
        refundedAmount: Number(row.amount ?? 0),
      },
      overrideAccess: true,
      req,
    });
    await tell(req, row, order).catch((error: unknown) => {
      req.payload.logger.error({ err: error, msg: 'The buyer was not told about the refund' });
    });
  }
  return doc;
};

/** The contract is as if it never was, so what it opened is closed. */
async function close(req: PayloadRequest, order: Row, back: number): Promise<void> {
  const how = { overrideAccess: true, req } as const;
  const id = order.id as number;
  if (order.status === 'issued') {
    await req.payload.update({ collection: 'orders', id, data: { status: 'cancelled' }, ...how });
  } else if (back <= 0) {
    // Nothing goes back: the right was lost or the term is over, and the
    // purchase stands.
    return;
  }
  const where = { order: { equals: id } };
  await req.payload.update({
    collection: 'enrolments',
    where,
    data: { status: 'cancelled' },
    ...how,
  });
  await req.payload.update({
    collection: 'courseSeats',
    where,
    data: { status: 'revoked', token: null },
    ...how,
  });
  await req.payload.update({
    collection: 'subscriptions',
    where,
    data: { status: 'cancelled' },
    ...how,
  });
}

async function tell(req: PayloadRequest, row: Row, order: Row): Promise<void> {
  const settings = await withdrawalSettings('sr', { payload: req.payload, req });
  if (!settings.returned || Number(row.amount ?? 0) <= 0) return;
  const billing = (await req.payload.findGlobal({
    slug: 'billing',
    depth: 0,
    overrideAccess: true,
    req,
  })) as unknown as BillingDetails;
  const words = wordsFor({
    billing,
    sellerEmail: 'office@konfirs.com',
    settings,
    order,
    buyerEmail: String(row.email),
  });
  // Here the day and the sum are those of the refund, not of the purchase.
  const text = fillText(settings.returned, {
    ...words,
    iznos: formatMoney(Number(row.amount)),
    datum: formatDay(calendarDay(String(row.returnedOn))),
  });
  await deliver({ to: String(row.email), ...moneyReturnedEmail(text), tag: 'povracaj' });
}
