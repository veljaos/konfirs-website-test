import type { Where } from 'payload';

/**
 * Whether the sample trainings are open.
 *
 * They exist so that the whole of Akademija can be walked through on a fresh
 * database. They are not an offer, so a visitor never meets one: not in the
 * catalogue, not by address, not in a search, not at the checkout. Only a
 * machine that says so, a developer's or the one that runs the tests, opens
 * them. Staff sees them in the admin either way.
 */
export const samplesOpen = (): boolean => process.env.KONFIRS_SHOW_SAMPLES?.trim() === 'true';

/** The condition that keeps samples out of a list. */
export const offeredOnly = (): Where[] =>
  samplesOpen() ? [] : [{ or: [{ sample: { equals: false } }, { sample: { exists: false } }] }];

export const isOffered = (course: { sample?: unknown }): boolean =>
  samplesOpen() || course.sample !== true;
