import type { Payload } from 'payload';
import { refId, relationId } from '@/lib/payload/ids';
import { calendarDay, today } from '@/lib/time/day';
import { issueFinal } from './issue';
import { isRegisteredInSef } from './sef';
import { deliverInvoice } from './deliver';
import { sefConnection } from '@/lib/connections/store';

/**
 * The final invoice, on the day the training was delivered.
 *
 * An advance invoice says money was taken before the service was given. The
 * final one closes it: it names the supply date, subtracts the advance and
 * ends in "Za uplatu 0,00". It is due the day the training happens, so it is
 * issued by a job rather than by somebody remembering.
 *
 * Only a B2B buyer gets one. A natural person gets a fiscal receipt and no
 * invoice at all. A buyer registered in SEF gets the same document, sent to
 * SEF rather than attached to an e-mail.
 *
 * It is safe to run as often as you like: `issueFinal` returns the invoice
 * that is already there rather than taking a second number.
 */
export async function issueDueFinals(
  payload: Payload,
  day: string | undefined = undefined,
): Promise<{ issued: number; skipped: number; failed: number; notSent: number }> {
  const asOf = day ?? today();
  const access = await sefConnection(payload);
  // Every paid training order whose advance invoice exists: the final one
  // closes an advance, so without an advance there is nothing to close.
  const advances = await payload.find({
    collection: 'invoices',
    where: { series: { equals: 'A' } },
    limit: 0,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });

  let issued = 0;
  let skipped = 0;
  let failed = 0;
  let notSent = 0;

  for (const row of advances.docs as { order?: unknown }[]) {
    const orderId = refId(row.order);
    if (!orderId) continue;

    const order = (await payload
      .findByID({ collection: 'orders', id: orderId, depth: 0, overrideAccess: true })
      .catch(() => null)) as Record<string, unknown> | null;
    if (!order || order.status !== 'paid') {
      skipped += 1;
      continue;
    }

    // A subscription has no day it is held on, and is not closed here.
    const courseId = relationId(order.course);
    if (!courseId) {
      skipped += 1;
      continue;
    }
    const course = (await payload
      .findByID({ collection: 'courses', id: courseId, depth: 0, overrideAccess: true })
      .catch(() => null)) as Record<string, unknown> | null;

    // A training with a date is delivered on that date. One that is taken at
    // the learner's own pace is delivered when it is finished, and that is
    // marked elsewhere; here it is simply not due.
    const startsOn = typeof course?.startsOn === 'string' ? calendarDay(course.startsOn) : null;
    if (!startsOn || startsOn > asOf) {
      skipped += 1;
      continue;
    }

    const buyer = (order.buyer ?? {}) as Record<string, string | null>;
    const pib = (buyer.pib ?? '').trim() || null;
    if (!pib) {
      skipped += 1;
      continue;
    }
    const sef = await isRegisteredInSef(pib, access);

    const outcome = await issueFinal({
      orderId,
      supplyDay: startsOn,
      sefRequired: sef.registered === true,
    });
    if (!outcome.ok) {
      failed += 1;
      continue;
    }

    // Issued is not sent. The final invoice used to stop here, which left
    // every KA-F sitting in the database with nobody told about it; now it
    // goes out the same run, by e-mail or to SEF, and the row records which.
    const delivered = await deliverInvoice(payload, outcome.id);
    if (!delivered.ok) notSent += 1;

    if (outcome.alreadyThere) skipped += 1;
    else issued += 1;
  }

  return { issued, skipped, failed, notSent };
}
