import type { BasePayload } from 'payload';
import { relationId } from '@/lib/payload/ids';

/** All a company that paid for a place is told about whoever took it. */
export interface SeatResult {
  finished: boolean;
  /** The overall result, once finished. Null when there was no exam. */
  score: number | null;
}

/**
 * Who finished what a company bought, and with what result.
 *
 * A failed exam is not a result to pass on: until somebody finishes, the
 * answer is "not yet" and nothing more. Trainings bought together count as
 * one, finished when all of them are.
 */
export async function resultsOfOrder(
  payload: BasePayload,
  orderId: number,
): Promise<Map<number, SeatResult>> {
  const enrolments = await payload.find({
    collection: 'enrolments',
    where: { and: [{ order: { equals: orderId } }, { status: { not_equals: 'cancelled' } }] },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  const ids = enrolments.docs.map((one) => one.id);
  const passed = ids.length
    ? await payload.find({
        collection: 'testAttempts',
        where: {
          and: [
            { enrolment: { in: ids } },
            { use: { equals: 'exam' } },
            { passed: { equals: true } },
            { status: { in: ['submitted', 'accepted'] } },
          ],
        },
        pagination: false,
        depth: 0,
        overrideAccess: true,
      })
    : { docs: [] };
  const best = new Map<number, number>();
  for (const one of passed.docs) {
    const enrolment = relationId(one.enrolment);
    if (enrolment === null || typeof one.score !== 'number') continue;
    best.set(enrolment, Math.max(best.get(enrolment) ?? 0, one.score));
  }

  const people = new Map<number, { finished: boolean; scores: number[] }>();
  for (const one of enrolments.docs) {
    const who = relationId(one.user);
    if (who === null) continue;
    const row = people.get(who) ?? { finished: true, scores: [] };
    row.finished &&= one.status === 'completed';
    const score = best.get(one.id);
    if (score !== undefined) row.scores.push(score);
    people.set(who, row);
  }
  return new Map(
    [...people].map(([who, row]) => [
      who,
      {
        finished: row.finished,
        score:
          row.finished && row.scores.length
            ? Math.round(row.scores.reduce((sum, one) => sum + one, 0) / row.scores.length)
            : null,
      },
    ]),
  );
}
