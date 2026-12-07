import { createHmac, timingSafeEqual } from 'node:crypto';

/**
 * The gap between "the password was right" and "you are signed in".
 *
 * The second factor is compulsory, so a correct password alone must not
 * produce a session. Payload's login gives back a token; instead of setting
 * it as the authentication cookie, it is held in a pending cookie of our own
 * for ten minutes while the code is asked for, and only moved across once
 * the code is right. Payload does not read that cookie, so a half-finished
 * login authenticates nothing.
 *
 * The pending cookie is signed, so its contents cannot be edited, and it is
 * httpOnly, SameSite=Strict and short-lived. It does hold a usable token:
 * somebody who can read it could sign in. That is the same reach as reading
 * the authentication cookie ten minutes later, and the alternative — asking
 * for the password again after the code — buys nothing against the same
 * attacker.
 */

/** Payload's own cookie. The config sets no prefix, so this is the default. */
export const AUTH_COOKIE = 'payload-token';
export const PENDING_COOKIE = 'konfirs_cekanje';
export const PENDING_MINUTES = 10;

/**
 * What the login still has to do before there is a session.
 *
 * `done` is the odd one: enrolment finishes by signing the reader in, and
 * Next then re-renders the enrolment page underneath the ten recovery codes
 * the action handed back. If the cookie simply went, that page would decide
 * nobody was signing in and navigate away, taking the codes with it — and
 * they are shown exactly once. So the cookie stays for its last few minutes
 * with the stage set to `done`, which means "stay where you are".
 */
export type PendingStage = 'code' | 'enrol' | 'done';

export interface PendingLogin {
  userId: string;
  /** Payload's token, held back until the second factor is done. */
  token: string;
  stage: PendingStage;
  /** Milliseconds since the epoch. */
  expiresAt: number;
  /** Where to send the reader once they are in. */
  next?: string;
}

function sign(value: string, secret: string): string {
  return createHmac('sha256', secret).update(value).digest('base64url');
}

export function signPending(pending: PendingLogin, secret: string): string {
  const value = Buffer.from(JSON.stringify(pending), 'utf8').toString('base64url');
  return `${value}.${sign(value, secret)}`;
}

export function readPending(
  cookie: string | null | undefined,
  secret: string,
  now = Date.now(),
): PendingLogin | null {
  if (!cookie) return null;

  const at = cookie.lastIndexOf('.');
  if (at <= 0) return null;
  const value = cookie.slice(0, at);
  const signature = cookie.slice(at + 1);

  const expected = sign(value, secret);
  const given = Buffer.from(signature);
  const want = Buffer.from(expected);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(value, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (!parsed || typeof parsed !== 'object') return null;

  const pending = parsed as Partial<PendingLogin>;
  if (typeof pending.userId !== 'string' || !pending.userId) return null;
  if (typeof pending.token !== 'string' || !pending.token) return null;
  if (pending.stage !== 'code' && pending.stage !== 'enrol' && pending.stage !== 'done')
    return null;
  if (typeof pending.expiresAt !== 'number' || !Number.isSafeInteger(pending.expiresAt))
    return null;
  if (pending.expiresAt <= now) return null;
  if (pending.next !== undefined && typeof pending.next !== 'string') return null;

  return {
    userId: pending.userId,
    token: pending.token,
    stage: pending.stage,
    expiresAt: pending.expiresAt,
    ...(pending.next ? { next: pending.next } : {}),
  };
}

export function pendingExpiry(from = Date.now()): number {
  return from + PENDING_MINUTES * 60_000;
}

/**
 * Where a signed-in reader is sent next.
 *
 * Only a path on this host, always starting with a single slash. Anything
 * else — another host, a protocol-relative address, a path with a backslash
 * a browser would read as a slash — is thrown away and the account page is
 * used instead. An open redirect in a login page is how a phishing link gets
 * to wear the right domain.
 */
export function safeNext(value: string | null | undefined, fallback = '/nalog'): string {
  if (!value) return fallback;
  if (!value.startsWith('/')) return fallback;
  if (value.startsWith('//')) return fallback;
  if (value.includes('\\')) return fallback;
  if (value.includes('://')) return fallback;
  return value;
}
