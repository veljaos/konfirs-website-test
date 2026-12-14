import { describe, expect, it } from 'vitest';
import { buildCredential, didDocument, hashedIdentity, issuerDid } from '../credential';
import { encodeList, LIST_BITS, statusListCredential } from '../bitstring';

/**
 * The badge, as a machine reads it.
 *
 * Three things have to hold or somebody else's verifier will refuse it: the
 * shape the specification names, an address that is hashed rather than
 * printed, and a revocation list whose bits are numbered the way the
 * specification numbers them.
 */

const input = {
  origin: 'https://akademija.konfirs.com',
  number: 'KA-C86A-K842-06FX-4VTR',
  holderName: 'Jelena Marković',
  holderEmail: 'Jelena@Example.com',
  courseTitle: 'Čitanje bilansa za vlasnike',
  courseSlug: 'citanje-bilansa-za-vlasnike',
  courseDescription: 'Obuka Konfirs Akademije u trajanju od 3 časa.',
  completedOn: '2026-12-10',
  statusIndex: 94_567,
};

describe('buildCredential', () => {
  const credential = buildCredential(input, 'a-fixed-salt');

  it('is an Open Badge on the 2.0 data model, in that order', () => {
    expect(credential['@context']).toEqual([
      'https://www.w3.org/ns/credentials/v2',
      'https://purl.imsglobal.org/spec/ob/v3p0/context-3.0.3.json',
    ]);
    expect(credential.type).toEqual(['VerifiableCredential', 'OpenBadgeCredential']);
    expect(credential.validFrom).toBe('2026-12-10T00:00:00Z');
  });

  it('is identified by its own verification page', () => {
    expect(credential.id).toBe('https://akademija.konfirs.com/provera/KA-C86A-K842-06FX-4VTR');
  });

  it('names the issuer by DID, which the well-known document resolves', () => {
    expect(issuerDid(input.origin)).toBe('did:web:akademija.konfirs.com');
    expect((credential.issuer as { id: string }).id).toBe('did:web:akademija.konfirs.com');
  });

  it('prints the name and hides the address', () => {
    const identifiers = (credential.credentialSubject as { identifier: Record<string, unknown>[] })
      .identifier;
    expect(identifiers[0]).toMatchObject({ identityType: 'name', hashed: false });
    expect(identifiers[0]?.identityHash).toBe('Jelena Marković');
    expect(identifiers[1]).toMatchObject({ identityType: 'emailAddress', hashed: true });
    expect(String(identifiers[1]?.identityHash)).toMatch(/^sha256\$[0-9a-f]{64}$/);
    expect(JSON.stringify(credential)).not.toContain('jelena@example.com');
  });

  it('hashes an address the same however it was typed', () => {
    expect(hashedIdentity('Jelena@Example.com', 'x').identityHash).toBe(
      hashedIdentity('  jelena@example.com ', 'x').identityHash,
    );
  });

  it('points at its own bit in the revocation list', () => {
    expect(credential.credentialStatus).toEqual({
      id: 'https://akademija.konfirs.com/status/1#94567',
      type: 'BitstringStatusListEntry',
      statusPurpose: 'revocation',
      statusListIndex: '94567',
      statusListCredential: 'https://akademija.konfirs.com/status/1',
    });
  });
});

describe('the revocation list', () => {
  it('sets the bit the specification names, counting from the most significant', async () => {
    const { gunzipSync } = await import('node:zlib');
    const encoded = encodeList([0, 7, 8, 94_567]);
    expect(encoded.startsWith('u')).toBe(true);
    const bytes = gunzipSync(Buffer.from(encoded.slice(1), 'base64url'));
    expect(bytes.length).toBe(LIST_BITS / 8);
    expect(bytes[0]).toBe(0b1000_0001);
    expect(bytes[1]).toBe(0b1000_0000);
    expect((bytes[94_567 >>> 3] ?? 0) & (0x80 >> (94_567 & 7))).toBeGreaterThan(0);
  });

  it('ignores an index that could not be in the list', () => {
    expect(() => encodeList([-1, LIST_BITS, Number.NaN])).not.toThrow();
  });

  it('is a credential of its own', () => {
    const list = statusListCredential({
      origin: input.origin,
      list: '1',
      encodedList: encodeList([]),
    });
    expect(list.type).toEqual(['VerifiableCredential', 'BitstringStatusListCredential']);
    expect((list.credentialSubject as { type: string }).type).toBe('BitstringStatusList');
  });
});

describe('didDocument', () => {
  it('publishes the public half, and only that', () => {
    const document = didDocument(input.origin, 'z6MkpyM5K76Pdu3M');
    expect(document.id).toBe('did:web:akademija.konfirs.com');
    expect(document.assertionMethod).toEqual(['did:web:akademija.konfirs.com#key-1']);
    expect(JSON.stringify(document)).not.toContain('secret');
  });
});
