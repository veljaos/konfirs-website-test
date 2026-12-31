import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * "The second factor was confirmed again, less than ten minutes ago."
 *
 * A session lasts a week, so an open browser is not proof that its owner is
 * sitting at it. Where a key is typed, the code is asked for once more, and
 * this signed cookie says for whom, in which session, and until when.
 */
export const RECENT_COOKIE = 'konfirs_potvrda';
export const RECENT_MINUTES = 10;

const mark = (value: string, secret: string) =>
  createHmac('sha256', secret).update(`recent:${value}`).digest('base64url');

export function signRecent(who: { user: string; session: string }, secret: string, now: number) {
  const until = now + RECENT_MINUTES * 60_000;
  const value = Buffer.from(JSON.stringify([who.user, who.session, until])).toString('base64url');
  return `${value}.${mark(value, secret)}`;
}

/** Until when the confirmation holds, or null when there is none for this session. */
export function readRecent(
  cookie: string | null | undefined,
  who: { user: string; session: string },
  secret: string,
  now: number = Date.now(),
): number | null {
  const [value, signature] = (cookie ?? '').split('.');
  if (!value || !signature) return null;
  const given = Buffer.from(signature);
  const want = Buffer.from(mark(value, secret));
  if (given.length !== want.length || !timingSafeEqual(given, want)) return null;
  const [user, session, until] = JSON.parse(Buffer.from(value, 'base64url').toString('utf8')) as [
    string,
    string,
    number,
  ];
  if (user !== who.user || session !== who.session || !who.session) return null;
  // A clock moved back must not make a confirmation last longer than it may.
  if (until <= now || until > now + RECENT_MINUTES * 60_000) return null;
  return until;
}
