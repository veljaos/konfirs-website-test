import { gzipSync } from 'node:zlib';

/**
 * Revocation, as a list anybody can fetch.
 *
 * A badge says where its own bit lives; this is the list that bit is in. It
 * is one long bitstring, gzipped and base64url, so a list of a hundred
 * thousand badges is a few kilobytes and says nothing about any of them
 * except whether it still stands.
 */

/** The minimum the specification allows: 16 kB of bits, 131072 of them. */
export const LIST_BITS = 131_072;

export function encodeList(revoked: Iterable<number>): string {
  const bytes = new Uint8Array(LIST_BITS / 8);
  for (const index of revoked) {
    if (!Number.isInteger(index) || index < 0 || index >= LIST_BITS) continue;
    // The specification numbers bits from the most significant one.
    bytes[index >>> 3] = (bytes[index >>> 3] ?? 0) | (0x80 >> (index & 7));
  }
  return `u${gzipSync(Buffer.from(bytes)).toString('base64url')}`;
}

/** The status list credential itself, which is also a verifiable credential. */
export function statusListCredential(options: {
  origin: string;
  list: string;
  encodedList: string;
}): Record<string, unknown> {
  return {
    '@context': ['https://www.w3.org/ns/credentials/v2'],
    id: `${options.origin}/status/${options.list}`,
    type: ['VerifiableCredential', 'BitstringStatusListCredential'],
    issuer: `did:web:${new URL(options.origin).host}`,
    validFrom: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
    credentialSubject: {
      id: `${options.origin}/status/${options.list}#list`,
      type: 'BitstringStatusList',
      statusPurpose: 'revocation',
      encodedList: options.encodedList,
    },
  };
}
