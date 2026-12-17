import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { unzipSync, zipSync } from 'fflate';
import { payloadClient } from '@/lib/payload/client';
import { CERTIFICATE_DIR } from '@/payload/upload-dirs';
import { relationId } from '@/lib/payload/ids';
import { academySettings } from '../settings';
import { normaliseNumber } from './numbers';
import { validateSignedPdf, type DocumentLanguage } from './worker';
import { certificateEmail } from '@/lib/email/templates';
import { deliver } from '@/lib/email/transport';
import { siteOrigin } from '@/lib/site';
import type { Payload } from 'payload';

/**
 * The signing queue.
 *
 * Veljko signs in the eUprava cloud, with his own qualified certificate.
 * There is no key on the server and no unattended signing, so the flow is a
 * round trip:
 *
 *   1. Documents wait here as `queued`, one job per language.
 *   2. "Preuzmi za potpis" gives a ZIP of the unsigned PDFs.
 *   3. He signs them on eUprava.
 *   4. "Otpremi potpisane" takes them back.
 *   5. Each file is judged by the worker: the signature covers the whole
 *      document, it is intact, it chains to a Serbian qualified root, the
 *      signer is the certificate configured in the admin, and the text on
 *      the pages is the text we drew.
 *   6. Only then is the document released to the learner.
 *
 * Step 5 cannot compare bytes. eUprava rewrites the original revision as it
 * signs, so the signed file is not the unsigned file with a signature
 * appended; what survives is the page, so the page is what is compared.
 *
 * Only steps 2 and 4 know they are a ZIP. When Liro Bridge gets its
 * `liro-bridge://` channel it replaces those two and nothing else, because
 * everything below works on one job at a time.
 */

export interface SigningJob {
  certificateId: number;
  number: string;
  lang: DocumentLanguage;
  kind: 'potvrda' | 'sertifikat';
  /** The file name inside the ZIP, which is how it comes back. */
  filename: string;
  bytes: Buffer;
}

export type SigningFailure =
  | 'no-signature'
  | 'range-not-whole-file'
  | 'bad-signature'
  | 'not-trusted'
  | 'wrong-signer'
  | 'not-our-document'
  | 'unknown-number'
  | 'already-signed'
  | 'unreadable'
  | 'not-configured'
  | 'unreachable';

export interface SigningResult {
  number: string;
  lang?: DocumentLanguage;
  ok: boolean;
  reason?: SigningFailure;
  detail?: string;
}

type Row = Record<string, unknown> & { id: number | string };
type Version = {
  lang?: unknown;
  unsignedFile?: unknown;
  file?: unknown;
  signed?: unknown;
};

function fileHash(bytes: Buffer | Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}

async function bytesOf(fileId: number): Promise<Buffer | null> {
  const payload = await payloadClient();
  const row = (await payload
    .findByID({ collection: 'certificateFiles', id: fileId, depth: 0, overrideAccess: true })
    .catch(() => null)) as { filename?: unknown } | null;
  const filename = typeof row?.filename === 'string' ? row.filename : '';
  if (!filename) return null;
  const safe = path.basename(filename);
  const full = path.join(CERTIFICATE_DIR, safe);
  if (path.dirname(path.resolve(full)) !== path.resolve(CERTIFICATE_DIR)) return null;
  return readFile(full).catch(() => null);
}

/** The file name a signed document comes back under. */
export function jobFilename(kind: string, number: string, lang: string): string {
  const word = kind === 'sertifikat' ? 'Sertifikat' : 'Potvrda';
  return `${word} ${number} ${lang}.pdf`;
}

/** What the file name says: the number and the language. */
export function readFilename(name: string): { number: string; lang: string } | null {
  const base = path.basename(name).replace(/\.pdf$/i, '');
  const cleaned = base.replace(/[-_\s](potpisano|signed)$/i, '');
  const parts = cleaned.split(/\s+/);
  // "Sertifikat KA-XXXX-XXXX-XXXX-XXXX sr-Latn", in any order that still has
  // a number and a language in it.
  const number = parts.find((part) => part.includes('-') && /^[A-Z]{2}-/i.test(part));
  const lang = parts.find((part) => /^(sr-Latn|sr-Cyrl|en)$/i.test(part));
  if (!number) return null;
  return { number: normaliseNumber(number), lang: lang ?? 'sr-Latn' };
}

/** Everything waiting for a signature, one job per language. */
export async function pendingJobs(limit = 200): Promise<SigningJob[]> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'certificates',
    where: { and: [{ status: { equals: 'queued' } }, { needsSignature: { equals: true } }] },
    sort: 'number',
    limit,
    depth: 0,
    overrideAccess: true,
  });

  const jobs: SigningJob[] = [];
  for (const row of found.docs as unknown as Row[]) {
    const kind = row.kind === 'sertifikat' ? 'sertifikat' : 'potvrda';
    for (const version of (row.versions ?? []) as Version[]) {
      if (version.signed === true) continue;
      const fileId = relationId(version.unsignedFile);
      if (fileId === null) continue;
      const bytes = await bytesOf(Number(fileId));
      if (!bytes) continue;
      const lang = String(version.lang ?? 'sr-Latn') as DocumentLanguage;
      jobs.push({
        certificateId: Number(row.id),
        number: String(row.number),
        lang,
        kind,
        filename: jobFilename(kind, String(row.number), lang),
        bytes,
      });
    }
  }
  return jobs;
}

/** The ZIP that goes to eUprava. */
export function packJobs(jobs: readonly SigningJob[]): Buffer {
  const entries: Record<string, Uint8Array> = {};
  for (const job of jobs) entries[job.filename] = new Uint8Array(job.bytes);
  // A PDF is already compressed, so storing is both faster and smaller.
  return Buffer.from(zipSync(entries, { level: 0 }));
}

/**
 * Take the signed files back.
 *
 * Every file is judged on its own: one bad file in a ZIP of forty must not
 * hold up the other thirty-nine, and it must not pass either.
 */
export async function acceptSignedZip(zip: Buffer | Uint8Array): Promise<SigningResult[]> {
  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(new Uint8Array(zip));
  } catch {
    return [{ number: '', ok: false, reason: 'unknown-number', detail: 'That is not a ZIP file.' }];
  }

  const results: SigningResult[] = [];
  for (const [name, bytes] of Object.entries(entries)) {
    if (!name.toLowerCase().endsWith('.pdf')) continue;
    results.push(await acceptSignedFile(name, Buffer.from(bytes)));
  }
  return results;
}

/** One signed file: judged, and released if it passes. */
export async function acceptSignedFile(name: string, pdf: Buffer): Promise<SigningResult> {
  const payload = await payloadClient();
  const settings = await academySettings();

  const named = readFilename(name);
  if (!named) return { number: name, ok: false, reason: 'unknown-number' };

  const found = await payload.find({
    collection: 'certificates',
    where: { number: { equals: named.number } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const row = found.docs[0] as unknown as Row | undefined;
  if (!row) return { number: named.number, ok: false, reason: 'unknown-number' };

  const versions = [...((row.versions ?? []) as Version[])];
  const index = versions.findIndex((version) => String(version.lang) === named.lang);
  if (index < 0) {
    return {
      number: named.number,
      ok: false,
      reason: 'unknown-number',
      detail: `There is no ${named.lang} version of that document.`,
    };
  }
  if (versions[index]?.signed === true) {
    return {
      number: named.number,
      lang: named.lang as DocumentLanguage,
      ok: false,
      reason: 'already-signed',
    };
  }

  const unsignedId = relationId(versions[index]?.unsignedFile);
  const unsigned = unsignedId === null ? null : await bytesOf(Number(unsignedId));

  const verdict = await validateSignedPdf({
    pdf,
    unsigned,
    expectSerial: settings.signerSerial,
    expectCommonName: settings.signerSubject,
  });

  if (!verdict.ok) {
    return {
      number: named.number,
      lang: named.lang as DocumentLanguage,
      ok: false,
      reason: (verdict.reason as SigningFailure) ?? 'unreadable',
      detail: verdict.detail,
    };
  }

  const file = await payload.create({
    collection: 'certificateFiles',
    data: { sha256: fileHash(pdf) },
    file: {
      data: pdf,
      name: `${named.number}-${named.lang}.pdf`,
      mimetype: 'application/pdf',
      size: pdf.byteLength,
    },
    overrideAccess: true,
  });

  versions[index] = {
    ...versions[index],
    file: file.id,
    fileSha256: fileHash(pdf),
    signed: true,
    signedAt: verdict.signedAt ?? new Date().toISOString(),
    signerSerial: verdict.signer?.serialNumber ?? null,
    signatureSummary: verdict.summary ?? null,
  } as Version;

  const allSigned = versions.every((version) => version.signed === true);

  await payload.update({
    collection: 'certificates',
    id: row.id as number,
    data: {
      versions: versions as never,
      ...(allSigned ? { status: 'issued', issuedAt: new Date().toISOString() } : {}),
    },
    overrideAccess: true,
  });

  // A Sertifikat is also a verifiable credential. The credential itself is
  // made when the document is drawn, because it travels inside the PDF, but
  // it only counts as valid once the signed document is out: until then the
  // status list says it is not. This is where that flips.
  if (allSigned && row.kind === 'sertifikat') {
    const { issueBadge } = await import('../badges/issue');
    await issueBadge(row.id).catch(() => undefined);
  }

  // And the person it belongs to is told, once, when the whole document is
  // signed. Before this nobody was: the queue released the file and said
  // nothing to the learner waiting for it.
  if (allSigned) await tellTheHolder(payload, row).catch(() => undefined);

  return { number: named.number, lang: named.lang as DocumentLanguage, ok: true };
}

/** Say in one sentence what went wrong, for the admin page. */
export function sayWhy(result: SigningResult): string {
  switch (result.reason) {
    case 'no-signature':
      return 'There is no signature in that file.';
    case 'range-not-whole-file':
      return 'The signature does not cover the whole document.';
    case 'bad-signature':
      return 'The signature does not check out: the file was changed after it was signed.';
    case 'not-trusted':
      return 'The signature is intact, but its certificate does not chain to a Serbian qualified root we trust.';
    case 'wrong-signer':
      return `Signed by somebody else${result.detail ? ` (${result.detail})` : ''}.`;
    case 'not-our-document':
      return 'The page under that signature is not the page we drew under this number.';
    case 'unknown-number':
      return result.detail ?? 'There is no document with that number.';
    case 'already-signed':
      return 'That one is already issued.';
    case 'not-configured':
      return 'The document worker is not configured, so nothing can be judged.';
    case 'unreachable':
      return `The document worker did not answer${result.detail ? `: ${result.detail}` : ''}.`;
    case 'unreadable':
      return `The signature could not be read${result.detail ? `: ${result.detail}` : ''}.`;
    default:
      return 'Signed and released.';
  }
}

/**
 * The one message that says a document is ready.
 *
 * It carries the signed PDF, because the thing the learner was waiting for
 * is the file, and it names the verification address so whoever they show it
 * to can check it without an account.
 */
async function tellTheHolder(payload: Payload, row: Row): Promise<void> {
  const user = (await payload
    .findByID({
      collection: 'users',
      id: relationId(row.user) ?? 0,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)) as { email?: unknown; documentLocale?: unknown } | null;
  const to = typeof user?.email === 'string' ? user.email : '';
  if (!to) return;

  const number = String(row.number);
  const kind = row.kind === 'potvrda' ? 'potvrda' : 'sertifikat';
  const message = certificateEmail({
    kind,
    number,
    title: String(row.courseTitle ?? ''),
    url: `${siteOrigin('akademija')}/api/akademija/dokument/${number}`,
    verifyUrl: `${siteOrigin('akademija')}/provera/${number}`,
  });

  // The language the learner reads their own documents in, where there is
  // one; otherwise the one the document was drawn in.
  const wanted =
    typeof user?.documentLocale === 'string'
      ? user.documentLocale
      : String(row.locale ?? 'sr-Latn');
  const versions = (Array.isArray(row.versions) ? row.versions : []) as Version[];
  const version = versions.find((one) => one.lang === wanted) ?? versions[0];
  const bytes = version?.file ? await signedBytes(payload, version.file) : null;

  await deliver({
    to,
    ...message,
    tag: 'dokument',
    attachments: bytes ? [{ filename: `${number}.pdf`, content: bytes }] : undefined,
  });
}

/** The signed file off disk, by the same rule the download route follows. */
async function signedBytes(payload: Payload, fileId: unknown): Promise<Buffer | null> {
  const id = relationId(fileId);
  if (!id) return null;
  const row = (await payload
    .findByID({ collection: 'certificateFiles', id, depth: 0, overrideAccess: true })
    .catch(() => null)) as { filename?: unknown } | null;
  const stored = typeof row?.filename === 'string' ? path.basename(row.filename) : '';
  if (!stored) return null;

  const full = path.join(CERTIFICATE_DIR, stored);
  if (path.dirname(path.resolve(full)) !== path.resolve(CERTIFICATE_DIR)) return null;
  return await readFile(full).catch(() => null);
}
