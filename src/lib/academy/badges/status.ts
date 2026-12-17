import { randomBytes } from 'node:crypto';
import { payloadClient } from '@/lib/payload/client';
import { buildCredential } from './credential';
import { encodeList, LIST_BITS, statusListCredential } from './bitstring';

/**
 * Revocation, as a list anybody can fetch.
 *
 * A badge says where its own bit lives; this is the list that bit is in. It
 * is one long bitstring, gzipped and base64url, so a list of a hundred
 * thousand badges is a few kilobytes and says nothing about any of them
 * except whether it still stands.
 *
 * The list is built from the database each time it is asked for. There is
 * no cache to go stale: revoking a certificate in the admin changes the
 * answer at once.
 */

/** Which badges are not valid right now: revoked, or not yet released. */
export async function revokedIndexes(): Promise<number[]> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'certificates',
    // Revoked, and also not yet released: a badge is prepared while its
    // Sertifikat is still waiting to be signed, so its bit has to say "not
    // valid" until the signed document is out. The bit is flipped back by
    // the release, and nothing has to remember to do it.
    where: {
      and: [{ kind: { equals: 'sertifikat' } }, { status: { not_equals: 'issued' } }],
    },
    limit: 5000,
    depth: 0,
    pagination: false,
    overrideAccess: true,
  });
  return (found.docs as unknown as { badge?: { statusIndex?: unknown } }[])
    .map((row) => Number(row.badge?.statusIndex))
    .filter((index) => Number.isInteger(index));
}

/**
 * A free place in the status list, chosen at random.
 *
 * It used to be "the highest plus one", which is wrong twice. It is a race:
 * two badges made in the same moment read the same highest and take the same
 * place, and then one revocation revokes both. And it leaks: the index is
 * public, inside every badge, so a counter tells anybody who looks how many
 * badges the Akademija has ever issued.
 *
 * So a place is drawn at random out of the whole list and checked against
 * what is taken. The list holds 131.072 places; with a few thousand badges a
 * first draw is almost always free, and the loop is there for the day it is
 * not. The database has a unique index on the column, so two calls that draw
 * the same number still end with one of them writing and the other drawing
 * again.
 */
export async function nextStatusIndex(): Promise<number> {
  const payload = await payloadClient();

  for (let attempt = 0; attempt < 50; attempt += 1) {
    const candidate = randomIndex();
    const taken = await payload.find({
      collection: 'certificates',
      where: { 'badge.statusIndex': { equals: candidate } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    if (taken.docs.length === 0) return candidate;
  }

  throw new Error('No free place was found in the badge status list.');
}

/** One place, uniformly, out of the whole list. */
function randomIndex(): number {
  const bytes = randomBytes(4).readUInt32BE(0);
  return bytes % LIST_BITS;
}

export { buildCredential, encodeList, LIST_BITS, statusListCredential };
