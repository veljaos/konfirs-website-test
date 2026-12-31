import { buildProforma, type Proforma } from './proforma';
import type { BillingDetails } from '@/payload/globals/billing';

/**
 * One order, read as a pro forma.
 *
 * The page and the PDF both start here, so that a figure on the screen and
 * the same figure in a file cannot drift apart. What differs between a Liro
 * subscription and a training on the Akademija is two lines, and both are
 * decided here rather than in either renderer.
 */

export interface RawPlan {
  name?: string;
  period?: string;
}

export interface RawCourse {
  title?: string;
  slug?: string;
}

export interface RawOrder {
  id?: number | string;
  proformaNumber?: string;
  legacyNumber?: string | null;
  /** What the drawn document carries, without the model in front of it. */
  paymentReference?: string | null;
  /** The IPS string the drawn document's QR was made from. */
  ipsQr?: string | null;
  amount?: number;
  status?: string;
  createdAt?: string;
  validUntil?: string | null;
  kind?: string;
  method?: string;
  seats?: number;
  plan?: unknown;
  course?: unknown;
  /** What was bought, in the words and at the price of that day. */
  line?: {
    title?: string | null;
    unitNet?: number | null;
    period?: string | null;
  } | null;
  buyer?: {
    name?: string | null;
    address?: string | null;
    city?: string | null;
    pib?: string | null;
    mb?: string | null;
  };
}

/** The figure without VAT, from the figure with it. */
function netOf(gross: unknown, vatRegistered: boolean): number {
  const amount = typeof gross === 'number' ? gross : 0;
  return vatRegistered ? Math.round(amount / 1.2) : amount;
}

export function proformaFromOrder(options: {
  order: RawOrder;
  number: string;
  billing: BillingDetails;
  /** The reader's address, which is where the pro forma was sent. */
  email: string;
}): Proforma {
  const { order } = options;
  const plan = (typeof order.plan === 'object' ? order.plan : null) as RawPlan | null;
  const course = (typeof order.course === 'object' ? order.course : null) as RawCourse | null;
  const forTraining = order.kind === 'course' || order.kind === 'bundle';
  const title = String(order.line?.title || course?.title || plan?.name || '');
  const net = netOf(order.amount, options.billing.vatRegistered === true);
  // A price for a whole group is one line: it does not divide by seven.
  const whole = Boolean(order.line?.title) && typeof order.line?.unitNet !== 'number';
  const seats = forTraining && !whole ? Math.max(1, Number(order.seats ?? 1)) : 1;
  const now = new Date().toISOString();

  const built = buildProforma({
    number: String(order.proformaNumber ?? options.number),
    issuedAt: String(order.createdAt ?? now),
    validUntil: String(order.validUntil ?? order.createdAt ?? now),
    // The order holds the gross, which is what the buyer owes. A pro forma is
    // built from the net and adds the VAT line itself, so it is taken back
    // out here rather than counted twice.
    amount: net,
    planName: title,
    period: forTraining
      ? null
      : (order.line?.period ?? plan?.period) === 'month'
        ? 'month'
        : 'year',
    quantity: seats,
    unitAmount: forTraining && seats > 1 ? (order.line?.unitNet ?? Math.round(net / seats)) : null,
    purpose: forTraining ? 'Obuka po predracunu' : null,
    buyer: {
      name: String(order.buyer?.name ?? ''),
      address: order.buyer?.address ?? null,
      city: order.buyer?.city ?? null,
      pib: order.buyer?.pib ?? null,
      mb: order.buyer?.mb ?? null,
      email: options.email,
    },
    billing: options.billing,
  });

  // What the drawn document says wins over what this would compute. They
  // agree, and the point is that they cannot stop agreeing: the file is the
  // document, and the page only shows it.
  return {
    ...built,
    reference: order.paymentReference ? `97${order.paymentReference}` : built.reference,
    ips: order.ipsQr ? order.ipsQr : built.ips,
    payable: order.ipsQr ? true : built.payable,
  };
}
