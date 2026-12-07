import { randomInt, scryptSync, timingSafeEqual } from 'node:crypto';

/**
 * Recovery codes: the way back in when the phone with the authenticator is
 * gone. Ten of them, shown once at enrolment and never again, each usable
 * once.
 *
 * They are hashed at rest. A recovery code is not a password — it is fifty
 * bits from a CSPRNG and nobody chose it, so it cannot be guessed from a
 * word list — but it is still a credential, and a copy of the database
 * should not be a copy of everybody's way past the second factor. scrypt
 * with a per-code salt costs about 25 ms here, which nobody notices on a
 * path used once a year, and which makes a stolen table worth very little.
 *
 * The alphabet leaves out the characters a person misreads when copying from
 * paper: 0/O, 1/I/L, and U, which is read as V in some hands.
 */

export const RECOVERY_CODE_COUNT = 10;
const ALPHABET = 'ABCDEFGHJKMNPQRSTVWXYZ23456789';
const GROUP = 5;
const GROUPS = 2;
const SCRYPT_COST = 16384;
const KEY_LENGTH = 32;
const SALT_BYTES = 16;

/** `A3F7K-9QM2X`, which is fifty bits and readable off a printed sheet. */
export function generateRecoveryCode(): string {
  const groups: string[] = [];
  for (let group = 0; group < GROUPS; group += 1) {
    let out = '';
    for (let i = 0; i < GROUP; i += 1) out += ALPHABET[randomInt(ALPHABET.length)];
    groups.push(out);
  }
  return groups.join('-');
}

export function generateRecoveryCodes(count = RECOVERY_CODE_COUNT): string[] {
  const codes = new Set<string>();
  while (codes.size < count) codes.add(generateRecoveryCode());
  return [...codes];
}

/**
 * What a person types is not what was shown: they lose the dash, they hold
 * shift, they paste a space. All of that is the same code.
 */
export function normalizeRecoveryCode(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function salted(code: string, salt: Buffer): Buffer {
  return scryptSync(normalizeRecoveryCode(code), salt, KEY_LENGTH, { N: SCRYPT_COST });
}

/** `salt:hash`, both hex. One string, because it is one database column. */
export function hashRecoveryCode(code: string): string {
  const salt = Buffer.from(Array.from({ length: SALT_BYTES }, () => randomInt(256)));
  return `${salt.toString('hex')}:${salted(code, salt).toString('hex')}`;
}

export function verifyRecoveryCode(code: string, stored: string): boolean {
  const [saltHex, hashHex] = stored.split(':');
  if (!saltHex || !hashHex) return false;

  let salt: Buffer;
  let expected: Buffer;
  try {
    salt = Buffer.from(saltHex, 'hex');
    expected = Buffer.from(hashHex, 'hex');
  } catch {
    return false;
  }
  if (salt.length !== SALT_BYTES || expected.length !== KEY_LENGTH) return false;

  return timingSafeEqual(salted(code, salt), expected);
}

export interface StoredRecoveryCode {
  hash: string;
  usedAt?: string | null;
}

export interface RecoveryMatch {
  /** Which of the stored codes it was, so the caller can mark it used. */
  index: number;
}

/**
 * Find the unused stored code this input is, if any.
 *
 * Every unused code is hashed, not only up to the first match, so that the
 * time this takes says nothing about where in the list the code was — or
 * whether the person has used eight of their ten.
 */
export function matchRecoveryCode(
  input: string,
  stored: readonly StoredRecoveryCode[],
): RecoveryMatch | null {
  let found: RecoveryMatch | null = null;

  stored.forEach((entry, index) => {
    if (entry.usedAt) return;
    if (verifyRecoveryCode(input, entry.hash) && !found) found = { index };
  });

  return found;
}

/** How many are left to use, which the account page tells the reader. */
export function unusedCount(stored: readonly StoredRecoveryCode[]): number {
  return stored.filter((entry) => !entry.usedAt).length;
}
