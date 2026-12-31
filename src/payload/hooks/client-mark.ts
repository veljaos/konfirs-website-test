import type { CollectionAfterChangeHook, CollectionBeforeChangeHook } from 'payload';
import { addDays, dayStart, today } from '@/lib/time/day';

/** How long a former client still reads what they read as a client. */
export const CLIENT_GRACE_DAYS = 30;

type Row = Record<string, unknown>;

/** The mark taken off leaves thirty days; put back on, it leaves none. */
export const clientMarkMoved: CollectionBeforeChangeHook = ({ data, originalDoc, operation }) => {
  if (operation !== 'update' || data.konfirsClient === undefined) return data;
  const before = (originalDoc as Row | undefined)?.konfirsClient === true;
  const now = data.konfirsClient === true;
  if (before === now) return data;
  return {
    ...data,
    clientUntil: now ? null : dayStart(addDays(today(), CLIENT_GRACE_DAYS)).toISOString(),
  };
};

export const clientMarkSaid: CollectionAfterChangeHook = async ({
  doc,
  previousDoc,
  operation,
  req,
}) => {
  const now = doc as Row;
  if (operation !== 'update' || !(previousDoc as Row | undefined)?.konfirsClient) return doc;
  if (now.konfirsClient || !now.clientUntil || !now.email) return doc;
  try {
    const { deliver } = await import('@/lib/email/transport');
    const { clientAccessEndsEmail } = await import('@/lib/email/templates');
    const { formatDate } = await import('@/lib/i18n/format');
    const message = clientAccessEndsEmail({ until: formatDate(String(now.clientUntil)) });
    await deliver({ to: String(now.email), ...message });
  } catch (error) {
    req.payload.logger.error({ err: error, msg: 'The message about the end of access did not go' });
  }
  return doc;
};
