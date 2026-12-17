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

/** The next free place in the list. */
export async function nextStatusIndex(): Promise<number> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'certificates',
    where: { 'badge.statusIndex': { exists: true } },
    sort: '-badge.statusIndex',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const last = found.docs[0] as unknown as { badge?: { statusIndex?: unknown } } | undefined;
  const highest = Number(last?.badge?.statusIndex);
  return Number.isInteger(highest) ? highest + 1 : 0;
}

export { buildCredential, encodeList, LIST_BITS, statusListCredential };
