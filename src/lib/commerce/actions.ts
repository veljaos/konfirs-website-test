'use server';

import { revalidatePath } from 'next/cache';
import { currentViewer } from '@/lib/auth/viewer';
import { deliver, officeAddress } from '@/lib/email/transport';
import { proformaEmail } from '@/lib/email/templates';
import { track } from '@/lib/events/track';
import { formatDate, formatMoney } from '@/lib/i18n/format';
import { payloadClient } from '@/lib/payload/client';
import { requestContext } from '@/lib/request-context';
import { siteOrigin } from '@/lib/site';
import { billingDetails } from './billing';
import { buildProforma } from './proforma';
import { orderSchema } from './schemas';
import type { OrderState } from './state';

/**
 * Order a subscription: an order with a pro forma number, and a subscription
 * waiting for the payment to be seen.
 *
 * Nothing is charged here and no card is taken. Konfirs is paid by transfer
 * and the subscription is switched on by hand, which is the whole of the
 * payment story in v1 and is said as much on the page.
 */
export async function orderPlan(_prev: OrderState, formData: FormData): Promise<OrderState> {
  const viewer = await currentViewer();
  if (!viewer) return { status: 'error', message: 'signInFirst' };

  const parsed = orderSchema.safeParse(Object.fromEntries(entries(formData)));
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? 'form');
      errors[field] ??= issue.message;
    }
    return { status: 'error', errors, message: 'checkTheForm' };
  }

  const payload = await payloadClient();
  const { site, locale } = await requestContext();

  const plans = await payload.find({
    collection: 'plans',
    where: { slug: { equals: parsed.data.plan } },
    locale,
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const plan = plans.docs[0] as
    | {
        id: number | string;
        name?: string;
        price?: number;
        period?: string;
        active?: boolean;
        comingLater?: boolean;
      }
    | undefined;

  if (!plan || plan.active === false || plan.comingLater === true) {
    return { status: 'error', message: 'planGone' };
  }
  if (typeof plan.price !== 'number' || plan.price <= 0) {
    // A plan with no price is a plan Veljko has not finished. It is not an
    // order anybody should be able to place.
    return { status: 'error', message: 'planNotPriced' };
  }

  const billing = await billingDetails();
  const validDays = billing.validDays ?? 8;
  const issuedAt = new Date();
  const validUntil = new Date(issuedAt.getTime() + validDays * 24 * 60 * 60 * 1000);

  const existing = await payload.find({
    collection: 'orders',
    where: {
      and: [
        { user: { equals: viewer.id } },
        { plan: { equals: plan.id } },
        { status: { equals: 'issued' } },
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const open = existing.docs[0] as { proformaNumber?: string } | undefined;
  if (open?.proformaNumber) {
    // One open pro forma per plan. A second one would be a second reference
    // for the same money.
    return { status: 'success', number: open.proformaNumber, message: 'orderAlreadyOpen' };
  }

  const order = (await payload.create({
    collection: 'orders',
    data: {
      user: viewer.id,
      plan: plan.id,
      amount: plan.price,
      currency: 'RSD',
      status: 'issued',
      validUntil: validUntil.toISOString(),
      requiresFiscalReceipt: !parsed.data.buyerPib,
      buyer: {
        name: parsed.data.buyerName,
        address: parsed.data.buyerAddress,
        city: parsed.data.buyerCity,
        pib: parsed.data.buyerPib ?? '',
        mb: parsed.data.buyerMb ?? '',
      },
    } as never,
    overrideAccess: true,
  })) as unknown as { id: number | string; proformaNumber?: string };

  const number = order.proformaNumber ?? '';

  await payload.create({
    collection: 'subscriptions',
    data: {
      user: viewer.id,
      plan: plan.id,
      status: 'pending',
      order: order.id,
    } as never,
    overrideAccess: true,
  });

  const proforma = buildProforma({
    number,
    issuedAt: issuedAt.toISOString(),
    validUntil: validUntil.toISOString(),
    amount: plan.price,
    planName: String(plan.name ?? ''),
    period: plan.period === 'year' ? 'year' : 'month',
    buyer: {
      name: parsed.data.buyerName,
      address: parsed.data.buyerAddress,
      city: parsed.data.buyerCity,
      pib: parsed.data.buyerPib ?? null,
      mb: parsed.data.buyerMb ?? null,
      email: viewer.email,
    },
    billing,
  });

  const url = `${siteOrigin(site)}/nalog/pretplata/predracun/${number}`;
  const message = proformaEmail({
    number,
    planName: proforma.planName,
    amount: formatMoney(proforma.total, locale),
    validUntil: formatDate(validUntil.toISOString(), locale),
    url,
    payable: proforma.payable,
  });

  await deliver({
    to: viewer.email,
    subject: message.subject,
    html: message.html,
    text: message.text,
  });
  await deliver({
    to: officeAddress(),
    subject: `${message.subject} — ${proforma.buyer.name}`,
    html: message.html,
    text: message.text,
  });

  if (!proforma.payable) {
    console.warn(
      `Pro forma ${number} was issued without payment details. Fill in Billing in the admin.`,
    );
  }

  await track({ kind: 'order_placed', site, user: { id: String(viewer.id) } });

  revalidatePath('/nalog/pretplata');
  revalidatePath('/nalog');

  return { status: 'success', number, message: 'orderPlaced' };
}

/** FormData without the keys React puts there for its own bookkeeping. */
function entries(formData: FormData): [string, string][] {
  const out: [string, string][] = [];
  for (const [key, value] of formData.entries()) {
    if (key.startsWith('$ACTION')) continue;
    if (typeof value === 'string') out.push([key, value]);
  }
  return out;
}
