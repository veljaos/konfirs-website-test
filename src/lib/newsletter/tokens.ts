import { randomBytes, timingSafeEqual } from 'node:crypto';

/**
 * The token that confirms a newsletter subscription and, afterwards, signs the
 * one-click unsubscribe link.
 *
 * It is kept after confirmation on purpose: the footer promises that leaving
 * takes one click, and a link in an e-mail cannot ask anybody to log in first.
 * One secret therefore does both jobs, and is compared in constant time so
 * that guessing cannot be narrowed down a character at a time.
 */
export function newsletterToken(): string {
  return randomBytes(24).toString('base64url');
}

export function tokensMatch(given: string, stored: string | null | undefined): boolean {
  if (!stored) return false;
  const a = Buffer.from(given, 'utf8');
  const b = Buffer.from(stored, 'utf8');
  if (a.byteLength !== b.byteLength) return false;
  return timingSafeEqual(a, b);
}
