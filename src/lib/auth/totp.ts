import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

/**
 * Time-based one-time passwords, RFC 6238, with Node's own crypto and no
 * library: it is an HMAC, a counter and a truncation, and the test vectors in
 * the RFC prove it.
 *
 * The second factor is compulsory on every account, so this code is on the
 * path of every login and is worth reading in full.
 */

export const TOTP_DIGITS = 6;
export const TOTP_STEP_SECONDS = 30;
/** How many steps either side of now are accepted, for a slow clock. */
export const TOTP_WINDOW = 1;
export const TOTP_ISSUER = 'Konfirs';

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Encode(buffer: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = '';

  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  return output;
}

export function base32Decode(input: string): Buffer {
  const clean = input.toUpperCase().replace(/=+$/, '').replace(/\s+/g, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (const character of clean) {
    const index = BASE32_ALPHABET.indexOf(character);
    if (index < 0) throw new Error(`Not a base32 character: ${character}`);
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }

  return Buffer.from(bytes);
}

/** A fresh secret: 20 bytes, which is what RFC 4226 asks for as a minimum. */
export function generateSecret(): string {
  return base32Encode(randomBytes(20));
}

/** The counter value for an instant. */
export function stepFor(atMs: number, step = TOTP_STEP_SECONDS): number {
  return Math.floor(atMs / 1000 / step);
}

function counterBuffer(counter: number): Buffer {
  const buffer = Buffer.alloc(8);
  buffer.writeUInt32BE(Math.floor(counter / 2 ** 32), 0);
  buffer.writeUInt32BE(counter % 2 ** 32, 4);
  return buffer;
}

/** The code for one counter value. HMAC-SHA1, as the RFC specifies. */
export function hotp(secretBase32: string, counter: number, digits = TOTP_DIGITS): string {
  const key = base32Decode(secretBase32);
  const digest = createHmac('sha1', key).update(counterBuffer(counter)).digest();
  const offset = (digest[digest.length - 1] as number) & 0x0f;
  const binary =
    (((digest[offset] as number) & 0x7f) << 24) |
    (((digest[offset + 1] as number) & 0xff) << 16) |
    (((digest[offset + 2] as number) & 0xff) << 8) |
    ((digest[offset + 3] as number) & 0xff);
  return String(binary % 10 ** digits).padStart(digits, '0');
}

export function totp(
  secretBase32: string,
  atMs: number = Date.now(),
  options: { digits?: number; step?: number } = {},
): string {
  const step = options.step ?? TOTP_STEP_SECONDS;
  return hotp(secretBase32, stepFor(atMs, step), options.digits ?? TOTP_DIGITS);
}

export interface VerifyResult {
  valid: boolean;
  /** The step the code belonged to, so it can be refused a second time. */
  step?: number;
  reason?: 'malformed' | 'no-match' | 'replayed';
}

/**
 * Check a code. A code is good for one step only: `lastAcceptedStep` is kept
 * on the account, and a code from that step or earlier is refused even if the
 * arithmetic agrees, so a code read over somebody's shoulder is already used.
 */
export function verifyTotp(
  secretBase32: string,
  code: string,
  options: {
    atMs?: number;
    window?: number;
    digits?: number;
    step?: number;
    lastAcceptedStep?: number | null;
  } = {},
): VerifyResult {
  const digits = options.digits ?? TOTP_DIGITS;
  const trimmed = code.replace(/\s+/g, '');
  if (!new RegExp(`^\\d{${digits}}$`).test(trimmed)) return { valid: false, reason: 'malformed' };

  const step = options.step ?? TOTP_STEP_SECONDS;
  const window = options.window ?? TOTP_WINDOW;
  const current = stepFor(options.atMs ?? Date.now(), step);

  for (let offset = -window; offset <= window; offset += 1) {
    const candidate = current + offset;
    const expected = hotp(secretBase32, candidate, digits);
    if (!constantTimeEquals(expected, trimmed)) continue;
    if (options.lastAcceptedStep != null && candidate <= options.lastAcceptedStep) {
      return { valid: false, reason: 'replayed' };
    }
    return { valid: true, step: candidate };
  }

  return { valid: false, reason: 'no-match' };
}

function constantTimeEquals(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length) return false;
  return timingSafeEqual(left, right);
}

/**
 * The URI an authenticator app reads from a QR code. The label carries the
 * issuer twice, which is what the apps expect and what makes two accounts on
 * the same service tell themselves apart.
 */
export function otpauthUri(options: {
  secret: string;
  account: string;
  issuer?: string;
  digits?: number;
  step?: number;
}): string {
  const issuer = options.issuer ?? TOTP_ISSUER;
  const label = encodeURIComponent(`${issuer}:${options.account}`);
  const params = new URLSearchParams({
    secret: options.secret,
    issuer,
    algorithm: 'SHA1',
    digits: String(options.digits ?? TOTP_DIGITS),
    period: String(options.step ?? TOTP_STEP_SECONDS),
  });
  return `otpauth://totp/${label}?${params.toString()}`;
}

/** The secret, grouped in fours, for somebody typing it in by hand. */
export function secretAsText(secret: string): string {
  return secret.replace(/(.{4})/g, '$1 ').trim();
}
