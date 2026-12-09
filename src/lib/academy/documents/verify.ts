import { payloadClient } from '@/lib/payload/client';
import { calendarDay } from '@/lib/time/day';
import { fileHash } from './pades';

/**
 * The verification page's one question: is this ours, and does it still
 * stand?
 *
 * What it gives back is deliberately four things and no more: the holder's
 * name, the training, the date and the status. An employer checking a
 * certificate has a right to know whether it is genuine. They have no right
 * to the learner's address, their score, their other trainings or when they
 * last signed in, and a verification page that leaked any of those would be
 * a directory of everybody who ever studied here.
 */

export interface Verification {
  number: string;
  kind: 'potvrda' | 'sertifikat';
  holderName: string;
  trainingTitle: string;
  issuedOn: string;
  status: 'valid' | 'revoked' | 'replaced';
  revokedOn: string | null;
  /** Set only when a file was uploaded with the check. */
  fileMatches?: boolean;
}

export async function verifyNumber(number: string): Promise<Verification | null> {
  const clean = number.trim().toUpperCase();
  if (!/^[A-Z]{1,6}-\d{4}-\d{1,8}$/.test(clean)) return null;

  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'certificates',
    where: { number: { equals: clean } },
    limit: 1,
    depth: 1,
    overrideAccess: true,
  });

  const row = found.docs[0] as unknown as Record<string, unknown> | undefined;
  // A document that was never issued does not exist as far as a stranger is
  // concerned: one still waiting for its signature, or one that would not
  // draw, is not a document yet.
  if (!row || row.status === 'queued' || row.status === 'failed') return null;

  const revocation = row.revocation as { at?: string | null } | null;
  const status =
    row.status === 'revoked' ? 'revoked' : row.status === 'replaced' ? 'replaced' : 'valid';

  return {
    number: String(row.number),
    kind: row.kind === 'sertifikat' ? 'sertifikat' : 'potvrda',
    holderName: String(row.holderName ?? ''),
    trainingTitle: String(
      row.courseTitle ?? (row.course as { title?: string } | null)?.title ?? '',
    ),
    issuedOn: typeof row.issuedOn === 'string' ? calendarDay(row.issuedOn) : '',
    status,
    revokedOn: revocation?.at ? calendarDay(revocation.at) : null,
  };
}

/**
 * The same check, with a file: is this the exact file we issued?
 *
 * It is a hash comparison and nothing else. The file is read, hashed and
 * dropped; nothing an employer uploads is stored.
 */
export async function verifyFile(bytes: Buffer | Uint8Array): Promise<Verification | null> {
  const hash = fileHash(bytes);
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'certificates',
    where: { sha256: { equals: hash } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const row = found.docs[0] as unknown as { number?: string } | undefined;
  if (!row?.number) return null;

  const verification = await verifyNumber(row.number);
  return verification ? { ...verification, fileMatches: true } : null;
}
