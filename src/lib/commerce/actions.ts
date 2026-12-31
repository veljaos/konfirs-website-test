'use server';

import { revalidatePath } from 'next/cache';
import { currentViewer } from '@/lib/auth/viewer';
import { track } from '@/lib/events/track';
import { isOpen, planOpen } from '@/lib/legal/gates';
import { payloadClient } from '@/lib/payload/client';
import { requestContext } from '@/lib/request-context';
import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { quote } from '@/lib/prices/model';
import { asking, pricesOf } from '@/lib/prices/store';
import { placeOrder } from './place';
import { orderSchema } from './schemas';
import type { OrderState } from './state';

/**
 * Order a subscription: an order with a pro forma number, and a subscription
 * waiting for the payment to be seen.
 *
 * Nothing is charged here and no card is taken. Konfirs is paid by transfer,
 * and marking the order paid in the admin is what switches it on.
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
  const { docs } = await payload.find({
    collection: 'plans',
    where: { and: [{ slug: { equals: parsed.data.plan } }, { state: { equals: 'shown' } }] },
    locale: DEFAULT_LOCALE,
    limit: 1,
    depth: 1,
    overrideAccess: true,
  });
  const plan = docs[0] as unknown as
    | {
        id: number;
        name?: string;
        places?: number | null;
        product?: { slug?: string } | null;
        opens?: string[] | null;
      }
    | undefined;
  if (!plan) return { status: 'error', message: 'planGone' };
  const thing = { product: plan.product?.slug, opens: plan.opens };
  if (!(await planOpen(payload, thing))) return { status: 'error', message: 'planClosed' };
  if (parsed.data.buyerKind === 'person' && !(await isOpen(payload, 'privateSale'))) {
    return { status: 'error', message: 'personClosed' };
  }

  // A plan with no price is not an order anybody should be able to place,
  // and neither is one whose price is only a trial once the site is open.
  const price = quote(await pricesOf('plans', plan.id), 1, asking({ client: viewer.client }));
  if (price.total === null) return { status: 'error', message: 'planNotPriced' };

  const placed = await placeOrder({
    viewer,
    what: {
      kind: 'subscription',
      id: plan.id,
      title: String(plan.name ?? ''),
      places: plan.places ?? 1,
      plan: thing,
    },
    quantity: 1,
    consent: parsed.data.consent === 'on',
    quote: { ...price, total: price.total },
    buyer: {
      name: parsed.data.buyerName,
      address: parsed.data.buyerAddress,
      city: parsed.data.buyerCity,
      ...(parsed.data.buyerKind === 'person'
        ? { pib: '', mb: '' }
        : { pib: parsed.data.buyerPib ?? '', mb: parsed.data.buyerMb ?? '' }),
    },
  });
  if (placed.already) {
    return { status: 'success', number: placed.number, message: 'orderAlreadyOpen' };
  }

  const { site } = await requestContext();
  await track({ kind: 'order_placed', site, user: { id: String(viewer.id) } });
  revalidatePath('/nalog/pretplata');
  revalidatePath('/nalog');
  return {
    status: 'success',
    number: placed.number,
    message: 'orderPlaced',
    opensOn: placed.opensOn,
  };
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
