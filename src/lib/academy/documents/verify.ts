import { createHash } from 'node:crypto';
import { payloadClient } from '@/lib/payload/client';
import { calendarDay } from '@/lib/time/day';
import { linkedInAddUrl } from '../linkedin';
import { academySettings } from '../settings';
import { siteOrigin } from '@/lib/site';
import { isWellFormed, normaliseNumber } from './numbers';
import type { DocumentLanguage } from './worker';

function fileHash(bytes: Buffer | Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}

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

export interface VerificationFile {
  lang: DocumentLanguage;
  fingerprint: string;
  fileId: number | null;
  signed: boolean;
}

export interface Verification {
  number: string;
  kind: 'potvrda' | 'sertifikat';
  holderName: string;
  trainingTitle: string;
  completedOn: string;
  issuedOn: string;
  status: 'valid' | 'revoked' | 'replaced';
  revokedOn: string | null;
  /** One per language the document exists in. */
  files: VerificationFile[];
  /** Set for a Sertifikat that carries an Open Badge. */
  badge: boolean;
  /** "Dodaj na LinkedIn", when there is a badge to add. */
  linkedinUrl: string | null;
  /** Set only when a file was uploaded with the check. */
  fileMatches?: boolean;
  matchedLang?: DocumentLanguage;
}

export async function verifyNumber(number: string): Promise<Verification | null> {
  const clean = normaliseNumber(number);
  // A number that cannot be ours is answered without asking the database:
  // the check character catches a typo, and nothing is learned by guessing.
  if (!isWellFormed(clean)) return null;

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

  const versions = Array.isArray(row.versions) ? (row.versions as Record<string, unknown>[]) : [];
  const hasBadge = typeof (row.badge as { credential?: unknown } | null)?.credential === 'string';
  const settings = await academySettings();
  const origin = siteOrigin('akademija');

  return {
    number: String(row.number),
    kind: row.kind === 'sertifikat' ? 'sertifikat' : 'potvrda',
    holderName: String(row.holderName ?? ''),
    trainingTitle: String(
      row.courseTitle ?? (row.course as { title?: string } | null)?.title ?? '',
    ),
    completedOn: typeof row.completedOn === 'string' ? calendarDay(row.completedOn) : '',
    issuedOn: typeof row.issuedOn === 'string' ? calendarDay(row.issuedOn) : '',
    status,
    revokedOn: revocation?.at ? calendarDay(revocation.at) : null,
    badge: hasBadge,
    linkedinUrl: hasBadge
      ? linkedInAddUrl({
          name: String(row.courseTitle ?? ''),
          number: String(row.number),
          issuedAt: String(row.issuedOn ?? ''),
          verifyUrl: `${origin}/provera/${String(row.number)}`,
          organisationId: settings.linkedinOrganisationId,
        })
      : null,
    files: versions.map((version) => ({
      lang: String(version.lang ?? 'sr-Latn') as DocumentLanguage,
      fingerprint: String(version.fingerprint ?? ''),
      fileId:
        version.file === null || version.file === undefined
          ? null
          : Number((version.file as { id?: number }).id ?? version.file),
      signed: version.signed === true,
    })),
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
    where: { 'versions.fileSha256': { equals: hash } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const row = found.docs[0] as unknown as
    { number?: string; versions?: Record<string, unknown>[] } | undefined;
  if (!row?.number) return null;

  const matched = (row.versions ?? []).find((version) => version.fileSha256 === hash);
  const verification = await verifyNumber(row.number);
  return verification
    ? {
        ...verification,
        fileMatches: true,
        matchedLang: String(matched?.lang ?? 'sr-Latn') as DocumentLanguage,
      }
    : null;
}
