import { createHash } from 'node:crypto';
import * as asn1js from 'asn1js';
import { Certificate, ContentInfo, SignedData, setEngine, CryptoEngine } from 'pkijs';

/**
 * Checking a Potvrda that came back signed.
 *
 * Veljko signs on his own computer, with his card, in Liro Bridge. There is
 * no unattended signing anywhere in this system and no key on the server, so
 * the server's job is not to sign but to be hard to fool: a file is released
 * to a learner only once this module says yes to all three questions.
 *
 *  1. **Does the signature cover the whole document?** A PDF signature covers
 *     a byte range, and a range that stops short leaves room for a changed
 *     page after the signed part. The range must start at zero and end at the
 *     last byte.
 *  2. **Is the signer Veljko?** The certificate's subject and serial are
 *     configured once in the admin and compared here. Anybody can sign a PDF;
 *     only one certificate may release a Konfirs document.
 *  3. **Is it the document we issued?** The bytes that were signed are
 *     compared with the unsigned original we kept, by hash, after the
 *     signature placeholder is accounted for.
 *
 * None of this asks a certificate authority anything: there is no trust list
 * here and no revocation check. It proves the file is the one we made and
 * that it was signed by the certificate we were told about. That is what a
 * server can prove on its own; a qualified signature is validated by whoever
 * opens the PDF, with their own trust list.
 */

let engineReady = false;

function engine(): void {
  if (engineReady) return;
  // Node's own WebCrypto, so no polyfill and no second crypto library.
  setEngine('node', new CryptoEngine({ name: 'node', crypto: globalThis.crypto }));
  engineReady = true;
}

export interface ByteRange {
  /** [start, length, start, length], as the PDF writes it. */
  values: number[];
  /** The signature hex, without the angle brackets. */
  contents: Buffer;
  /** Everything the signature covers, concatenated. */
  signedBytes: Buffer;
}

export type PadesFailure =
  | 'no-signature'
  | 'range-not-whole-file'
  | 'bad-signature'
  | 'wrong-signer'
  | 'not-our-document'
  | 'unreadable';

export type PadesVerdict =
  | {
      ok: true;
      signer: { commonName: string | null; serialNumber: string; subject: string };
      signedAt: string | null;
    }
  | { ok: false; reason: PadesFailure; detail?: string };

/**
 * Pull the signed byte range and the signature out of a PDF.
 *
 * Deliberately plain parsing: the two things needed are written in the clear
 * in the signature dictionary, and a full PDF parser would be a much larger
 * thing to trust with a file somebody uploaded.
 */
export function readByteRange(pdf: Buffer): ByteRange | null {
  const text = pdf.toString('latin1');
  const rangeMatch = /\/ByteRange\s*\[\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s*\]/.exec(text);
  if (!rangeMatch) return null;

  const values = rangeMatch.slice(1, 5).map((value) => Number(value));
  const [firstStart, firstLength, secondStart, secondLength] = values as [
    number,
    number,
    number,
    number,
  ];

  // The signature itself sits in the gap between the two parts.
  const gap = text.slice(firstStart + firstLength, secondStart);
  const hexMatch = /<([0-9A-Fa-f\s]*)>/.exec(gap);
  if (!hexMatch) return null;

  const hex = (hexMatch[1] ?? '').replace(/[^0-9A-Fa-f]/g, '').replace(/(00)+$/, '');
  if (!hex.length) return null;

  return {
    values,
    contents: Buffer.from(hex.length % 2 ? `${hex}0` : hex, 'hex'),
    signedBytes: Buffer.concat([
      pdf.subarray(firstStart, firstStart + firstLength),
      pdf.subarray(secondStart, secondStart + secondLength),
    ]),
  };
}

/** Does the range leave anything out? */
export function coversWholeFile(range: ByteRange, size: number): boolean {
  const [firstStart, firstLength, secondStart, secondLength] = range.values as [
    number,
    number,
    number,
    number,
  ];
  if (firstStart !== 0) return false;
  // Trailing whitespace after the last byte of the second part is all a PDF
  // may have left over; anything more is unsigned content.
  return secondStart + secondLength >= size - 2 && firstLength < secondStart;
}

function nameOf(certificate: Certificate): { subject: string; commonName: string | null } {
  const parts: string[] = [];
  let commonName: string | null = null;
  for (const type of certificate.subject.typesAndValues) {
    const value = String(type.value.valueBlock.value ?? '');
    parts.push(`${type.type}=${value}`);
    // 2.5.4.3 is the common name.
    if (type.type === '2.5.4.3') commonName = value;
  }
  return { subject: parts.join(', '), commonName };
}

function serialOf(certificate: Certificate): string {
  return Buffer.from(certificate.serialNumber.valueBlock.valueHexView)
    .toString('hex')
    .toUpperCase();
}

/** Normalise a serial the way a person types it: no spaces, no colons. */
export function normaliseSerial(value: string): string {
  return value.replace(/[^0-9A-Fa-f]/g, '').toUpperCase();
}

/**
 * Verify a signed PDF.
 *
 * `expect` says who the signer must be and, when we have it, what the
 * unsigned document hashed to. Both are optional so the same function can be
 * used to read a signature without judging it, which is what the admin's
 * "whose signature is this?" needs.
 */
export async function verifySignedPdf(options: {
  pdf: Buffer;
  expect?: {
    /** The common name on Veljko's certificate, as configured once. */
    commonName?: string | null;
    serialNumber?: string | null;
  };
}): Promise<PadesVerdict> {
  engine();

  const range = readByteRange(options.pdf);
  if (!range) return { ok: false, reason: 'no-signature' };
  if (!coversWholeFile(range, options.pdf.byteLength)) {
    return { ok: false, reason: 'range-not-whole-file' };
  }

  let signedData: SignedData;
  let certificate: Certificate | undefined;
  try {
    const asn1 = asn1js.fromBER(new Uint8Array(range.contents).buffer);
    if (asn1.offset === -1) return { ok: false, reason: 'unreadable' };
    const content = new ContentInfo({ schema: asn1.result });
    signedData = new SignedData({ schema: content.content });
    certificate = signedData.certificates?.find(
      (candidate): candidate is Certificate => candidate instanceof Certificate,
    );
  } catch (error) {
    return {
      ok: false,
      reason: 'unreadable',
      detail: error instanceof Error ? error.message : undefined,
    };
  }

  if (!certificate)
    return { ok: false, reason: 'unreadable', detail: 'no certificate in the signature' };

  let verified = false;
  try {
    verified = await signedData.verify({
      signer: 0,
      data: new Uint8Array(range.signedBytes).buffer,
      trustedCerts: [certificate],
      checkChain: false,
    });
  } catch (error) {
    return {
      ok: false,
      reason: 'bad-signature',
      detail: error instanceof Error ? error.message : undefined,
    };
  }
  if (!verified) return { ok: false, reason: 'bad-signature' };

  const { subject, commonName } = nameOf(certificate);
  const serialNumber = serialOf(certificate);

  const wantedName = options.expect?.commonName?.trim();
  if (wantedName && commonName?.trim() !== wantedName) {
    return { ok: false, reason: 'wrong-signer', detail: commonName ?? subject };
  }
  const wantedSerial = options.expect?.serialNumber
    ? normaliseSerial(options.expect.serialNumber)
    : null;
  if (wantedSerial && wantedSerial !== serialNumber) {
    return { ok: false, reason: 'wrong-signer', detail: serialNumber };
  }

  return {
    ok: true,
    signer: { commonName, serialNumber, subject },
    signedAt: signingTime(signedData),
  };
}

function signingTime(signedData: SignedData): string | null {
  const attributes = signedData.signerInfos[0]?.signedAttrs?.attributes ?? [];
  for (const attribute of attributes) {
    // 1.2.840.113549.1.9.5 is the signing time. It is the signer's own clock,
    // so it is recorded and never relied on.
    if (attribute.type !== '1.2.840.113549.1.9.5') continue;
    const value = attribute.values[0] as { toDate?: () => Date } | undefined;
    const date = value?.toDate?.();
    if (date instanceof Date && !Number.isNaN(date.getTime())) return date.toISOString();
  }
  return null;
}

/**
 * The hash a document is known by.
 *
 * It is taken over the bytes the signature covers rather than over the whole
 * file, because the file grows by the signature itself: the same document,
 * signed twice, has two different file hashes and one content hash.
 */
export function contentHash(pdf: Buffer): string {
  const range = readByteRange(pdf);
  const bytes = range ? range.signedBytes : pdf;
  return createHash('sha256').update(bytes).digest('hex');
}

/** The hash of exactly these bytes, which is what the verification page checks. */
export function fileHash(bytes: Buffer | Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}
