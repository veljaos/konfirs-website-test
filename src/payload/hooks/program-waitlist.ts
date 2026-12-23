import type { CollectionAfterChangeHook } from 'payload';
import { isReady, tellWaiting } from '@/lib/programs-waitlist';

/**
 * A program that becomes "Dostupno" tells the people who asked.
 *
 * Nothing here can break the save: a mail server that is down leaves the
 * rows where they are, and the daily job tries them again.
 */
export const tellThoseWaiting: CollectionAfterChangeHook = async ({ doc, req }) => {
  if (!isReady(doc)) return doc;
  try {
    await tellWaiting(req.payload, doc, req);
  } catch (error) {
    req.payload.logger.warn(
      `Programs: those waiting were not told: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
  return doc;
};
