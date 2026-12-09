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

  let deleted = 0;
  let failed = 0;
  for (const row of found.docs as unknown as { id: number | string }[]) {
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
