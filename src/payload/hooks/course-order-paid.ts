import type { CollectionAfterChangeHook } from 'payload';
import { createSeats } from '@/lib/academy/enrol';

/**
 * Marking a training order paid is what creates its seats.
 *
 * It is a hook rather than a button, because "paid" is a field Veljko already
 * changes in the admin and a second way to do the same thing is a second
 * thing to get wrong. `createSeats` is guarded by a flag on the order, so
 * saving a paid order again creates nothing.
 *
 * It never throws: a failure here would stop Veljko from recording a payment
 * he has actually received, which is worse than a missing seat he can make by
 * saving the order again.
 */
export const courseOrderPaid: CollectionAfterChangeHook = async ({ doc, previousDoc, req }) => {
  try {
    const now = doc as Record<string, unknown>;
    if ((now.kind !== 'course' && now.kind !== 'bundle') || now.status !== 'paid') return doc;
    if ((previousDoc as Record<string, unknown> | undefined)?.status === 'paid') return doc;
    // The row is handed over: inside this hook the database still has
    // the order as it was before it was marked paid.
    await createSeats(now.id as number, { order: now, req });
  } catch (error) {
    console.warn(
      '[akademija] the seats were not created:',
      error instanceof Error ? error.message : error,
    );
  }
  return doc;
};
