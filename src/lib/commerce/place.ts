import { issueAndSendProforma } from '@/lib/academy/invoices/send';
import { cardAvailable } from '@/lib/academy/payments';
import type { Viewer } from '@/lib/auth/viewer';
import { payloadClient } from '@/lib/payload/client';
import { vatOn, type Quote } from '@/lib/prices/model';
import { requestContext } from '@/lib/request-context';
import { billingDetails } from './billing';

/**
 * Placing an order: the one place it happens, whatever is bought.
 *
 * The price is asked for on the server, for this buyer and this number, and
 * written on the order together with the name and the number of people. A
 * price that changes tomorrow changes nothing about an order from today.
 */
export interface Buyer {
  name: string;
  address: string;
  city: string;
  pib: string;
  mb: string;
}

export type Purchase =
  | { kind: 'subscription'; id: number; title: string; places: number }
  | { kind: 'course'; id: number; title: string }
  | { kind: 'bundle'; id: number; title: string; courses: number[] };

export interface Placed {
  number: string;
  orderId: number | string;
  amount: number;
  /** An order for the same thing was already waiting to be paid. */
  already: boolean;
}

const FIELD = { subscription: 'plan', course: 'course', bundle: 'bundle' } as const;

export async function placeOrder(options: {
  viewer: Viewer;
  what: Purchase;
  quantity: number;
  quote: Quote & { total: number };
  buyer: Buyer;
  card?: boolean;
}): Promise<Placed> {
  const { viewer, what, quote } = options;
  const payload = await payloadClient();
  const { site, locale } = await requestContext();
  const billing = await billingDetails();

  // One open pro forma for one thing. A second one would be a second
  // reference for the same money.
  const waiting = await payload.find({
    collection: 'orders',
    where: {
      and: [
        { user: { equals: viewer.id } },
        { [FIELD[what.kind]]: { equals: what.id } },
        { status: { equals: 'issued' } },
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const open = waiting.docs[0] as
    { id: number; proformaNumber?: string; amount?: number } | undefined;
  if (open?.proformaNumber) {
    return {
      number: open.proformaNumber,
      orderId: open.id,
      amount: Number(open.amount ?? 0),
      already: true,
    };
  }

  // The order holds what the buyer owes, VAT included, because that is what
  // a payment is matched against.
  const amount = quote.total + vatOn(quote.total, billing.vatRegistered === true);
  const validUntil = new Date(
    Date.now() + (billing.validDays ?? 15) * 24 * 60 * 60 * 1000,
  ).toISOString();

  const order = (await payload.create({
    collection: 'orders',
    data: {
      user: viewer.id,
      kind: what.kind,
      [FIELD[what.kind]]: what.id,
      ...(what.kind === 'bundle' ? { courses: what.courses } : {}),
      ...(what.kind === 'subscription' ? {} : { seats: options.quantity }),
      amount,
      currency: 'RSD',
      status: 'issued',
      validUntil,
      requiresFiscalReceipt: !options.buyer.pib,
      method: options.card && cardAvailable() ? 'card' : 'transfer',
      line: {
        title: what.title,
        unitNet: quote.unit,
        period: quote.period,
        places: what.kind === 'subscription' ? what.places : null,
        clientPrice: viewer.client,
        trialPrice: quote.trial,
      },
      buyer: options.buyer,
    } as never,
    overrideAccess: true,
  })) as unknown as { id: number | string };

  if (what.kind === 'subscription') {
    await payload.create({
      collection: 'subscriptions',
      data: {
        user: viewer.id,
        plan: what.id,
        status: 'pending',
        places: what.places,
        order: order.id,
      } as never,
      overrideAccess: true,
    });
  }

  // The number, the document and the message, in that order and once. The
  // predračun is drawn now rather than the first time somebody opens it, so
  // the gapless series follows orders and not downloads.
  const { number } = await issueAndSendProforma({
    orderId: order.id,
    to: viewer.email,
    site,
    locale,
    kind: what.kind,
    planName: what.title,
    amountGross: amount,
    validUntil,
  });
  if (!number) {
    console.warn(
      `Pro forma for order ${String(order.id)} was not drawn. Check Billing in the admin and the Liro Folio engine.`,
    );
  }
  return { number, orderId: order.id, amount, already: false };
}
