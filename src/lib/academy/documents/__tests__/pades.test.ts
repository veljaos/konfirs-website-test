import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  contentHash,
  coversWholeFile,
  fileHash,
  normaliseSerial,
  readByteRange,
  verifySignedPdf,
} from '../pades';

/**
 * Real signed files, made by scripts/make-signing-fixtures.mjs: one signed
 * with the certificate the admin expects, one with another certificate, one
 * altered after signing, and the unsigned original.
 */
const here = resolve(__dirname, 'fixtures');
const read = (name: string) => readFileSync(resolve(here, name));
const signers = JSON.parse(read('signers.json').toString('utf8')) as {
  mine: { commonName: string; serialNumber: string };
  other: { commonName: string; serialNumber: string };
};

const valid = read('signed-valid.pdf');
const other = read('signed-other-signer.pdf');
const altered = read('signed-altered.pdf');
const unsigned = read('unsigned.pdf');

describe('readByteRange', () => {
  it('finds the range and the signature in a signed file', () => {
    const range = readByteRange(valid);
    expect(range).not.toBeNull();
    expect(range?.values[0]).toBe(0);
    expect(range?.contents.byteLength).toBeGreaterThan(500);
    expect(range?.signedBytes.byteLength).toBeGreaterThan(400);
  });

  it('finds nothing in a file that was never signed', () => {
    expect(readByteRange(unsigned)).toBeNull();
  });

  it('says the range covers the whole file', () => {
    const range = readByteRange(valid);
    expect(range && coversWholeFile(range, valid.byteLength)).toBe(true);
  });

  it('refuses a range that starts past the first byte', () => {
    const range = readByteRange(valid);
    expect(
      range && coversWholeFile({ ...range, values: [8, 100, 200, 50] }, valid.byteLength),
    ).toBe(false);
  });

  it('refuses a range that stops before the end of the file', () => {
    const range = readByteRange(valid);
    expect(range && coversWholeFile(range, valid.byteLength + 500)).toBe(false);
  });
});

describe('verifySignedPdf', () => {
  it('accepts a file signed by the certificate we expect', async () => {
    const verdict = await verifySignedPdf({ pdf: valid, expect: signers.mine });
    expect(verdict.ok).toBe(true);
    if (verdict.ok) {
      expect(verdict.signer.commonName).toBe('Veljko Stanojevic');
      expect(verdict.signer.serialNumber).toBe(normaliseSerial(signers.mine.serialNumber));
    }
  });

  it('refuses a file signed by somebody else', async () => {
    const verdict = await verifySignedPdf({ pdf: other, expect: signers.mine });
    expect(verdict).toMatchObject({ ok: false, reason: 'wrong-signer' });
  });

  it('refuses a file altered after it was signed', async () => {
    const verdict = await verifySignedPdf({ pdf: altered, expect: signers.mine });
    expect(verdict.ok).toBe(false);
    if (!verdict.ok) expect(verdict.reason).toBe('bad-signature');
  });

  it('refuses a file with no signature at all', async () => {
    expect(await verifySignedPdf({ pdf: unsigned })).toMatchObject({
      ok: false,
      reason: 'no-signature',
    });
  });

  it('reads a signature without judging the signer when nothing is expected', async () => {
    const verdict = await verifySignedPdf({ pdf: other });
    expect(verdict.ok).toBe(true);
    if (verdict.ok) expect(verdict.signer.commonName).toBe('Neko Drugi');
  });

  it('refuses the right person with the wrong serial', async () => {
    const verdict = await verifySignedPdf({
      pdf: valid,
      expect: { commonName: 'Veljko Stanojevic', serialNumber: 'DEADBEEF' },
    });
    expect(verdict).toMatchObject({ ok: false, reason: 'wrong-signer' });
  });

  it('takes a serial typed with colons and spaces', async () => {
    const spaced = normaliseSerial(signers.mine.serialNumber).match(/.{2}/g)!.join(':');
    const verdict = await verifySignedPdf({ pdf: valid, expect: { serialNumber: spaced } });
    expect(verdict.ok).toBe(true);
  });
});

describe('the hashes', () => {
  it('gives the same content hash for the document however it was signed', () => {
    // The same unsigned document, signed by two different people: one
    // document, so one content hash.
    expect(contentHash(other)).toBe(contentHash(valid));
  });

  it('gives a different content hash once the content is altered', () => {
    expect(contentHash(altered)).not.toBe(contentHash(valid));
  });

  it('hashes exactly the bytes it is given', () => {
    expect(fileHash(valid)).not.toBe(fileHash(other));
    expect(fileHash(valid)).toBe(fileHash(Buffer.from(valid)));
  });
});
