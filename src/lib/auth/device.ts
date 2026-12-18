import { createHmac, createHash, timingSafeEqual } from 'node:crypto';

/**
 * "Trust this device for 30 days".
 *
 * The cookie says who the device belongs to, which device it is, and until
 * when; the signature says we wrote it. It is not a session — the reader
 * still signs in with their password — it only answers whether the second
 * factor may be skipped this time. That is why it is bound to the account as
 * well as to the device: a trust cookie carried to another account's login
 * is worth nothing.
 *
 * Staff never get it. An editor or an admin reaches the admin interface, and
 * the brief is explicit that those accounts enter a code every time.
 */

export const TRUST_COOKIE = 'konfirs_uredjaj';
export const TRUST_DAYS = 30;

/** Roles that may never skip the second factor, whatever they tick. */
const NEVER_TRUSTED = ['admin', 'editor'];

export function mayTrustDevice(roles: readonly string[] | null | undefined): boolean {
  return !(roles ?? []).some((role) => NEVER_TRUSTED.includes(role));
}

/**
 * What identifies a device, as far as a browser lets us: the user agent and
 * the language it asks for, hashed with the application secret so the value
 * stored on the account says nothing on its own.
 */
export function deviceHash(
  parts: { userAgent?: string | null; acceptLanguage?: string | null },
  secret: string,
): string {
  return createHash('sha256')
    .update(secret)
    .update('\u0000')
    .update(parts.userAgent ?? '')
    .update('\u0000')
    .update(parts.acceptLanguage ?? '')
    .digest('hex')
    .slice(0, 32);
}

export interface TrustToken {
  userId: string;
  device: string;
  /** Milliseconds since the epoch. */
  expiresAt: number;
}

function body(token: TrustToken): string {
  return `${token.userId}.${token.device}.${token.expiresAt}`;
}

function sign(value: string, secret: string): string {
  return createHmac('sha256', secret).update(value).digest('base64url');
}

export function signTrustToken(token: TrustToken, secret: string): string {
  const value = body(token);
  return `${value}.${sign(value, secret)}`;
}

/**
 * The token this cookie carries, or null for anything that is not one: a
 * wrong signature, a shape we did not write, an expiry that has passed.
 */
export function readTrustToken(
  cookie: string | null | undefined,
  secret: string,
  now = Date.now(),
): TrustToken | null {
  if (!cookie) return null;

  const parts = cookie.split('.');
  if (parts.length !== 4) return null;
  const [userId, device, expiry, signature] = parts as [string, string, string, string];

  const expiresAt = Number(expiry);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= now) return null;

  const expected = sign(`${userId}.${device}.${expiry}`, secret);
  const given = Buffer.from(signature);
  const want = Buffer.from(expected);
  if (given.length !== want.length || !timingSafeEqual(given, want)) return null;

  return { userId, device, expiresAt };
}

/** Whether this cookie lets this account, on this device, skip the code. */
export function trustsThisLogin(token: TrustToken | null, userId: string, device: string): boolean {
  if (!token) return false;
  return token.userId === userId && token.device === device;
}

export function trustExpiry(from = Date.now(), days = TRUST_DAYS): number {
  return from + days * 24 * 60 * 60 * 1000;
}

/**
 * A label for the list of trusted devices on /nalog/bezbednost, so a reader can
 * tell which one to revoke. It is a guess from the user agent and it says so
 * in the interface; nothing depends on it being right. It answers null when
 * it cannot tell, and the page writes "unknown device" in the reader's own
 * language — no user-facing words are built here.
 */
export function deviceLabel(userAgent: string | null | undefined): string | null {
  const ua = userAgent ?? '';
  if (!ua.trim()) return null;

  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /OPR\//.test(ua)
      ? 'Opera'
      : /Firefox\//.test(ua)
        ? 'Firefox'
        : /Chrome\//.test(ua)
          ? 'Chrome'
          : /Safari\//.test(ua)
            ? 'Safari'
            : null;

  const platform = /Android/.test(ua)
    ? 'Android'
    : /iPhone|iPad|iPod/.test(ua)
      ? 'iOS'
      : /Windows/.test(ua)
        ? 'Windows'
        : /Mac OS X|Macintosh/.test(ua)
          ? 'macOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : null;

  if (browser && platform) return `${browser}, ${platform}`;
  return browser ?? platform;
}
