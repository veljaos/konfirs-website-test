import { relationId } from '@/lib/payload/ids';

/**
 * Seat arithmetic.
 *
 * Seats are rows, one per place bought, so these functions only count. That
 * is deliberate: a number kept in step by hand drifts, and a company that
 * paid for ten places and can only hand out nine has a complaint nobody can
 * answer from the database.
 */
export interface SeatRow {
  status: 'free' | 'invited' | 'accepted' | 'revoked';
}

export interface SeatCount {
  bought: number;
  free: number;
  invited: number;
  taken: number;
}

export function countSeats(rows: readonly SeatRow[]): SeatCount {
  let free = 0;
  let invited = 0;
  let taken = 0;
  for (const row of rows) {
    if (row.status === 'accepted') taken += 1;
    else if (row.status === 'invited') invited += 1;
    else if (row.status === 'free') free += 1;
  }
  // A withdrawn seat is not bought any more and is not free either: it was
  // given back. It is excluded from the total so the figures add up.
  return { bought: free + invited + taken, free, invited, taken };
}

/** Whether there is a place left to invite somebody to. */
export function hasFreeSeat(rows: readonly SeatRow[]): boolean {
  return rows.some((row) => row.status === 'free');
}

/**
 * Whether a cohort still has room.
 *
 * `limit` null means no limit. `enrolled` counts people, not seats: a company
 * that bought ten places and handed out three has used three of the cohort.
 */
export function cohortHasRoom(limit: number | null | undefined, enrolled: number): boolean {
  if (limit === null || limit === undefined) return true;
  if (!Number.isFinite(limit) || limit <= 0) return true;
  return enrolled < limit;
}

/**
 * A pasted list of addresses, turned into the invitations that can be sent.
 *
 * Somebody with eight people to invite has their addresses in a column in a
 * spreadsheet or in a line in an e-mail, separated by commas, spaces or new
 * lines. Typing them one at a time into one field is the part of this job
 * that makes people put it off, so the field takes the lot.
 *
 * What comes back says exactly what will happen: which addresses will be
 * invited, which were written twice, which are not addresses at all, and
 * which are past the number of seats that were bought. Nothing is silently
 * dropped, because an invitation that never went is worse than an error.
 */
export interface SeatInvitations {
  /** In the order they were written, de-duplicated, within the free seats. */
  invite: string[];
  /** Written more than once, or already holding a seat on this order. */
  duplicates: string[];
  /** Not an e-mail address. */
  invalid: string[];
  /** Real and new, but there are no seats left for them. */
  overflow: string[];
}

/** Good enough to be worth sending to: a name, an at, a dotted domain. */
function looksLikeAnAddress(value: string): boolean {
  return /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(value);
}

export function parseInvitations(
  pasted: string,
  options: { freeSeats: number; taken?: readonly string[] },
): SeatInvitations {
  const taken = new Set((options.taken ?? []).map((address) => address.trim().toLowerCase()));
  const seen = new Set<string>();

  const invite: string[] = [];
  const duplicates: string[] = [];
  const invalid: string[] = [];
  const overflow: string[] = [];

  for (const raw of pasted.split(/[\s,;]+/)) {
    const address = raw.trim().replace(/^[<"']+|[>"',.]+$/g, '');
    if (!address) continue;

    if (!looksLikeAnAddress(address)) {
      invalid.push(address);
      continue;
    }

    const key = address.toLowerCase();
    if (seen.has(key) || taken.has(key)) {
      duplicates.push(address);
      continue;
    }
    seen.add(key);

    if (invite.length < Math.max(0, options.freeSeats)) invite.push(address);
    else overflow.push(address);
  }

  return { invite, duplicates, invalid, overflow };
}

/**
 * Free places, put together by person: one in each training of the order.
 *
 * An order for one training gives sets of one, which is what a seat always
 * was.
 */
export function freeSets<T extends { status?: unknown; course?: unknown }>(
  rows: readonly T[],
  courses: readonly number[],
): T[][] {
  const byCourse = courses.map((course) =>
    rows.filter((row) => row.status === 'free' && relationId(row.course) === course),
  );
  const count = Math.min(...byCourse.map((list) => list.length));
  if (!Number.isFinite(count)) return [];
  return Array.from({ length: count }, (_, at) =>
    byCourse.flatMap((list) => (list[at] ? [list[at]] : [])),
  );
}
