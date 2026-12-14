import { createHmac } from 'node:crypto';

/**
 * A document's number: `KA-C86A-K842-06FX-4VTR`.
 *
 * Not a counter. A counter says how many documents exist and lets anybody
 * walk the list; this is the first 75 bits of an HMAC of the document's own
 * data, in Crockford's base 32, with one check character. Without the key
 * nobody can make a number that belongs to a document, and a mistyped one is
 * caught before the database is asked.
 *
 * The key lives only on the server, in AKADEMIJA_NUMBER_KEY. Invoices are the
 * other way round and must be sequential: the law says so, and they are
 * numbered in `invoices.ts`.
 */

/** Crockford's alphabet: no I, L, O or U, so nothing reads as something else. */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

export type DocumentKind = 'sertifikat' | 'potvrda';

export function luhn32(body: string): string {
  let factor = 2;
  let total = 0;
  for (let index = body.length - 1; index >= 0; index -= 1) {
    const addend = factor * ALPHABET.indexOf(body[index] as string);
    factor = factor === 2 ? 1 : 2;
    total += Math.floor(addend / 32) + (addend % 32);
  }
  return ALPHABET[(32 - (total % 32)) % 32] as string;
}

/** The key, or the demo key the tests use. */
export function numberKey(): Buffer {
  const configured = process.env.AKADEMIJA_NUMBER_KEY;
  if (configured) return Buffer.from(configured, 'utf8');
  return Buffer.from('demo-key-not-for-production', 'utf8');
}

export function numberKeyConfigured(): boolean {
  return Boolean(process.env.AKADEMIJA_NUMBER_KEY);
}

/**
 * The number for one document.
 *
 * The fields are the document's identity: which kind it is, which enrolment
 * it belongs to, whose name is on it, which training, and the day it was
 * finished. The enrolment is in there because two people with the same name
 * who finish the same training on the same day must not collide.
 */
export function documentNumber(options: {
  kind: DocumentKind;
  enrolmentId: string | number;
  holderName: string;
  courseId: string | number;
  completedOn: string;
  key?: Buffer;
  prefix?: string;
}): string {
  return numberFromFields(
    [
      options.kind === 'sertifikat' ? 'S' : 'P',
      String(options.enrolmentId),
      options.holderName,
      String(options.courseId),
      options.completedOn,
    ],
    options.key,
    options.prefix ?? 'KA',
  );
}

/**
 * The number for a given list of fields. The reference implementation in
 * `documents/konfirs_documents/idgen.py` takes the same list, which is what
 * the tests compare against.
 */
export function numberFromFields(fields: readonly string[], key?: Buffer, prefix = 'KA'): string {
  const digest = createHmac('sha256', key ?? numberKey())
    .update(fields.join('|'))
    .digest();
  // The first 75 bits, as fifteen base-32 characters.
  let bits = BigInt(`0x${digest.subarray(0, 10).toString('hex')}`) >> 5n;
  const letters: string[] = [];
  for (let index = 0; index < 15; index += 1) {
    letters.push(ALPHABET[Number(bits & 31n)] as string);
    bits >>= 5n;
  }
  const body = letters.reverse().join('');
  const full = body + luhn32(body);
  const groups = [full.slice(0, 4), full.slice(4, 8), full.slice(8, 12), full.slice(12, 16)];
  return `${prefix}-${groups.join('-')}`;
}

/** Is this a number at all? Asked before the database is. */
export function isWellFormed(value: string): boolean {
  const clean = value.trim().toUpperCase();
  const parts = clean.split('-');
  if (parts.length !== 5) return false;
  const body = parts.slice(1).join('');
  if (body.length !== 16) return false;
  if (![...body].every((character) => ALPHABET.includes(character))) return false;
  return luhn32(body.slice(0, 15)) === body[15];
}

/** The number as it is written, from anything a person might have typed. */
export function normaliseNumber(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, '');
}
