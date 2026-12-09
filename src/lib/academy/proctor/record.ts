import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { PROCTOR_FLAGS, type ProctorFlag } from '../model';

/**
 * Recording one thing the proctor saw.
 *
 * It appends and never replaces, and it never changes the attempt's status:
 * a flag is something a person reads afterwards, not a verdict. An attempt
 * that is no longer running takes no more events, and an attempt that
 * belongs to somebody else takes none at all.
 *
 * The rule lives here, on its own, because two callers need it: the route
 * the watcher posts to while the attempt is being sat, and the tests.
 */

/** A hundred events is plenty for one attempt; a page that loops cannot fill the database. */
const MOST_EVENTS = 200;

export interface FlagInput {
  attempt: number;
  flag: ProctorFlag;
  seconds?: number | null;
  detail?: string | null;
  /** Whose attempt it must be. */
  userId: number;
  /** The clock, so a test can hold it still. */
  now?: number;
}

export function isProctorFlag(value: unknown): value is ProctorFlag {
  return typeof value === 'string' && (PROCTOR_FLAGS as readonly string[]).includes(value);
}

export async function recordFlag(input: FlagInput): Promise<{ ok: boolean }> {
  const payload = await payloadClient();
  const row = (await payload
    .findByID({
      collection: 'testAttempts',
      id: input.attempt,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)) as {
    user?: unknown;
    status?: string;
    events?: Record<string, unknown>[] | null;
  } | null;

  if (!row || row.status !== 'started' || relationId(row.user) !== input.userId) {
    return { ok: false };
  }

  const events = Array.isArray(row.events) ? row.events : [];
  if (events.length >= MOST_EVENTS) return { ok: true };

  await payload.update({
    collection: 'testAttempts',
    id: input.attempt,
    data: {
      events: [
        ...events,
        {
          at: input.now ?? Date.now(),
          flag: input.flag,
          seconds: input.seconds ?? null,
          detail: input.detail ?? null,
        },
      ],
    },
    overrideAccess: true,
  });
  return { ok: true };
}
