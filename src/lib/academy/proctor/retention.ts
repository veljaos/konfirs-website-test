import type { BasePayload } from 'payload';

/**
 * Deleting the recordings whose time is up.
 *
 * Every recording is stamped, when it arrives, with the day it may be
 * deleted, taken from the retention period in the Akademija settings. This
 * deletes the ones past that day, and that is all it deletes: the attempt,
 * its score and the decision somebody made about it stay. A review that was
 * made on evidence has to remain explainable after the evidence is gone, so
 * the flags on the attempt and the reason given are kept.
 *
 * Most recordings are gone long before that, because deciding about an
 * attempt deletes its recordings at once. A decision that could not delete
 * one leaves it to this.
 *
 * It runs daily. Nothing in the application reads a recording after this,
 * and nothing restores one: there is no second copy.
 */
export async function deleteExpiredRecordings(
  payload: BasePayload,
  now = new Date(),
): Promise<{ deleted: number; failed: number }> {
  const found = await payload.find({
    collection: 'proctorRecordings',
    where: { deleteAfter: { less_than: now.toISOString() } },
    limit: 500,
    depth: 0,
    overrideAccess: true,
  });

  return remove(payload, found.docs);
}

/** Every recording of one attempt, once somebody has decided about it. */
export async function deleteRecordingsOf(
  payload: BasePayload,
  attempt: number,
): Promise<{ deleted: number; failed: number }> {
  const found = await payload.find({
    collection: 'proctorRecordings',
    where: { attempt: { equals: attempt } },
    pagination: false,
    depth: 0,
    overrideAccess: true,
  });
  return remove(payload, found.docs);
}

async function remove(
  payload: BasePayload,
  rows: { id: number | string }[],
): Promise<{ deleted: number; failed: number }> {
  let deleted = 0;
  let failed = 0;
  for (const row of rows) {
    try {
      // Payload deletes the file on disk with the row.
      await payload.delete({ collection: 'proctorRecordings', id: row.id, overrideAccess: true });
      deleted += 1;
    } catch (error) {
      failed += 1;
      payload.logger.error({ msg: 'A recording would not delete', id: row.id, error });
    }
  }

  return { deleted, failed };
}
