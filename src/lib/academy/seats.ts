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
