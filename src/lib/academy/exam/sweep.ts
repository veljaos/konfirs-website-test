import type { BasePayload } from 'payload';
import { GRACE_SECONDS, submitAttempt, type AttemptRow } from './attempt';

/**
 * Closing the attempts nobody came back to.
 *
 * An attempt whose time has run out is not finished by the clock: the clock
 * only stops the learner from sending more answers. If the browser was
 * closed, or the power went, the attempt would sit at "started" for ever:
 * never graded, never reviewed, and never counted against the attempts the
 * learner is allowed. So an hourly sweep closes each one and grades what the
 * server already held, exactly as a late submission is graded.
 *
 * It grades and nothing more. A flagged attempt still goes to "Na pregledu"
 * for a person to read, and nothing here fails anybody.
 */
export async function closeAbandonedAttempts(
  payload: BasePayload,
  now = Date.now(),
): Promise<{ closed: number; failed: number }> {
  const cutoff = new Date(now - GRACE_SECONDS * 1000).toISOString();
  const found = await payload.find({
    collection: 'testAttempts',
    where: {
      and: [{ status: { equals: 'started' } }, { dueAt: { less_than: cutoff } }],
    },
    sort: 'dueAt',
    limit: 200,
    depth: 0,
    overrideAccess: true,
  });

  let closed = 0;
  let failed = 0;

  for (const row of found.docs as unknown as AttemptRow[]) {
    const outcome = await submitAttempt({
      attemptId: row.id,
      answers: {},
      now,
      site: 'akademija',
      // The server is submitting this, not the learner: grade what is saved
      // rather than refusing it for being late.
      late: true,
    });

    if (outcome.ok) closed += 1;
    else {
      failed += 1;
      payload.logger.error({
        msg: 'An abandoned attempt would not close',
        attempt: row.id,
        reason: outcome.reason,
      });
    }
  }

  return { closed, failed };
}
