import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { unzipSync, zipSync } from 'fflate';
import { payloadClient } from '@/lib/payload/client';
import { CERTIFICATE_DIR } from '@/payload/upload-dirs';
import { relationId } from '@/lib/payload/ids';
import { academySettings } from '../settings';
import { contentHash, fileHash, verifySignedPdf, type PadesFailure } from './pades';

/**
 * The signing queue.
 *
 * Veljko signs on his own computer, with his card, in Liro Bridge. There is
 * no key on the server and no unattended signing, so the flow is deliberately
 * a round trip:
 *
 *   1. Documents wait here as `queued`.
 *   2. "Preuzmi za potpis" gives a ZIP of the unsigned PDFs.
 *   3. He signs them on his computer.
 *   4. "Otpremi potpisane" takes the ZIP back.
 *   5. Each file is checked: the signature covers the whole document, the
 *      signer is the certificate configured in the admin, and the content is
 *      the content we drew.
 *   6. Only then is the document released to the learner.
 *
 * Step 2 and step 4 are the only parts that know they are a ZIP. Liro Bridge
 * will later get a `liro-bridge://` channel that starts the agent, fetches
 * the job over HTTPS, asks for consent and sends the signed file back; when
 * it does, it replaces those two steps and nothing else, because everything
 * below works on one job at a time.
 */

export interface SigningJob {
  certificateId: number;
  number: string;
  /** The file name inside the ZIP, which is how it comes back. */
  filename: string;
  bytes: Buffer;
  /** The hash of the document as we drew it, without a signature. */
  contentSha256: string;
}

export interface SigningResult {
  number: string;
  ok: boolean;
  reason?: PadesFailure | 'unknown-number' | 'already-signed';
  detail?: string;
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

/** Everything waiting for a signature. */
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
  for (const row of found.docs as unknown as Record<string, unknown>[]) {
    const fileId = relationId(row.unsignedFile);
    if (fileId === null) continue;
    const bytes = await bytesOf(fileId);
    if (!bytes) continue;
    jobs.push({
      certificateId: Number(row.id),
      number: String(row.number),
      filename: `${String(row.number)}.pdf`,
      bytes,
      contentSha256: String(row.contentSha256 ?? ''),
    });
  }
  return jobs;
}

/** The ZIP that goes to Veljko's computer. */
export function packJobs(jobs: readonly SigningJob[]): Buffer {
  const entries: Record<string, Uint8Array> = {};
  for (const job of jobs) entries[job.filename] = new Uint8Array(job.bytes);
  // A PDF is already compressed, so storing is both faster and smaller.
  return Buffer.from(zipSync(entries, { level: 0 }));
}

/**
 * Take the signed ZIP back.
 *
 * Every file is judged on its own: one bad file in a ZIP of forty must not
 * hold up the other thirty-nine, and it must not pass either. The result
 * lists each document and what happened to it.
 */
export async function acceptSignedZip(zip: Buffer | Uint8Array): Promise<SigningResult[]> {
  const payload = await payloadClient();
  const settings = await academySettings();

  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(new Uint8Array(zip));
  } catch {
    return [{ number: '', ok: false, reason: 'unknown-number', detail: 'That is not a ZIP file.' }];
  }

  const results: SigningResult[] = [];

  for (const [name, bytes] of Object.entries(entries)) {
    const base = path.basename(name);
    if (!base.toLowerCase().endsWith('.pdf')) continue;
    // Liro Bridge writes the signed file beside the original, sometimes with
    // a suffix. The number is what identifies it.
    const number = base.replace(/\.pdf$/i, '').replace(/[-_](potpisano|signed)$/i, '');

    const found = await payload.find({
      collection: 'certificates',
      where: { number: { equals: number } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const row = found.docs[0] as unknown as Record<string, unknown> | undefined;
    if (!row) {
      results.push({ number, ok: false, reason: 'unknown-number' });
      continue;
    }
    if (row.status === 'issued') {
      results.push({ number, ok: false, reason: 'already-signed' });
      continue;
    }

    const pdf = Buffer.from(bytes);
    const verdict = await verifySignedPdf({
      pdf,
      expect: {
        commonName: settings?.signerSubject ?? null,
        serialNumber: settings?.signerSerial ?? null,
      },
    });

    if (!verdict.ok) {
      results.push({ number, ok: false, reason: verdict.reason, detail: verdict.detail });
      continue;
    }

    // The third question: is this the document we drew? The signature can be
    // perfect and the content still be somebody else's page.
    const expected = String(row.contentSha256 ?? '');
    if (expected && contentHash(pdf) !== expected) {
      results.push({ number, ok: false, reason: 'not-our-document' });
      continue;
    }

    const file = await payload.create({
      collection: 'certificateFiles',
      data: { sha256: fileHash(pdf) },
      file: {
        data: pdf,
        name: `${number}.pdf`,
        mimetype: 'application/pdf',
        size: pdf.byteLength,
      },
      overrideAccess: true,
    });

    await payload.update({
      collection: 'certificates',
      id: row.id as number,
      data: {
        status: 'issued',
        file: file.id,
        sha256: fileHash(pdf),
        issuedAt: new Date().toISOString(),
        signature: {
          signerSubject: verdict.signer.subject,
          signerSerial: verdict.signer.serialNumber,
          signedAt: verdict.signedAt,
          coversWholeDocument: true,
          contentMatched: true,
        },
      },
      overrideAccess: true,
    });

    results.push({ number, ok: true });
  }

  return results;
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
    case 'wrong-signer':
      return `Signed by somebody else${result.detail ? ` (${result.detail})` : ''}.`;
    case 'not-our-document':
      return 'That is not the document we drew under this number.';
    case 'unknown-number':
      return result.detail ?? 'There is no document with that number.';
    case 'already-signed':
      return 'That one is already issued.';
    case 'unreadable':
      return `The signature could not be read${result.detail ? `: ${result.detail}` : ''}.`;
    default:
      return 'Signed and released.';
  }
}
