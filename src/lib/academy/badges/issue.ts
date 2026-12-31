import { payloadClient } from '@/lib/payload/client';
import { refId } from '@/lib/payload/ids';
import { siteOrigin } from '@/lib/site';
import { calendarDay } from '@/lib/time/day';
import { academySettings } from '../settings';
import { buildCredential, issuerDid } from './credential';
import { signCredential } from './sign';
import { nextStatusIndex } from './status';

/**
 * Issuing the badge that goes with a Sertifikat.
 *
 * It happens when the document is released, not when it is drawn: a badge
 * for a certificate nobody has yet would be a claim about nothing. The
 * credential is built, given its place in the revocation list, signed if
 * the issuer's key is configured, and kept on the row.
 *
 * Without the key the badge is still built and still downloadable. It
 * simply carries no proof, and the page says so rather than implying one.
 */

type Row = Record<string, unknown> & { id: number | string };

export type BadgeOutcome =
  | { ok: true; signed: boolean; alreadyThere: boolean }
  | { ok: false; reason: 'not-a-certificate' | 'not-issued' | 'no-course' };

/**
 * The badge of a Sertifikat that has been released.
 *
 * A badge is a claim that somebody finished a training, and a Sertifikat only
 * says that once it has been signed and released, so this is the gate.
 */
export async function issueBadge(certificateId: number | string): Promise<BadgeOutcome> {
  return await makeBadge(certificateId, { onlyWhenIssued: true });
}

/**
 * The same credential, made while the document is still being drawn.
 *
 * The Sertifikat carries its badge inside it as an embedded file, and a
 * signature covers the bytes of the file, so the credential has to exist
 * before the PDF is drawn rather than after it is released. It is the same
 * credential either way: the number, the holder and the training are all
 * decided by then, and the status index is taken once and kept.
 */
export async function prepareBadge(certificateId: number | string): Promise<BadgeOutcome> {
  return await makeBadge(certificateId, { onlyWhenIssued: false });
}

async function makeBadge(
  certificateId: number | string,
  options: { onlyWhenIssued: boolean },
): Promise<BadgeOutcome> {
  const payload = await payloadClient();
  const row = (await payload
    .findByID({ collection: 'certificates', id: certificateId, depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as Row | null;
  if (!row) return { ok: false, reason: 'not-a-certificate' };
  if (row.kind !== 'sertifikat') return { ok: false, reason: 'not-a-certificate' };
  if (options.onlyWhenIssued && row.status !== 'issued') return { ok: false, reason: 'not-issued' };

  const badge = (row.badge ?? {}) as { credential?: unknown; statusIndex?: unknown };
  if (typeof badge.credential === 'string' && badge.credential) {
    return {
      ok: true,
      signed: row.badge !== null && (row.badge as { signed?: boolean }).signed === true,
      alreadyThere: true,
    };
  }

  const courseId = refId(row.course);
  const course = courseId
    ? ((await payload
        .findByID({
          collection: 'courses',
          id: courseId,
          locale: 'sr',
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null)) as unknown as Row | null)
    : null;
  if (!course) return { ok: false, reason: 'no-course' };

  const user = (await payload
    .findByID({ collection: 'users', id: refId(row.user), depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as Row | null;

  const settings = await academySettings();
  const origin = siteOrigin('akademija');
  const statusIndex =
    typeof badge.statusIndex === 'number' ? badge.statusIndex : await nextStatusIndex();

  const hours = typeof course.hours === 'number' ? course.hours : null;
  const credential = buildCredential({
    origin,
    number: String(row.number),
    holderName: String(row.holderName ?? ''),
    holderEmail: String(user?.email ?? ''),
    courseTitle: String(course.title ?? row.courseTitle ?? ''),
    courseSlug: String(course.slug ?? ''),
    courseDescription: hours
      ? `Obuka Konfirs Akademije u trajanju od ${String(hours)} časa.`
      : 'Obuka Konfirs Akademije.',
    objectives: Array.isArray(row.topics)
      ? (row.topics as { text?: string }[]).flatMap((one) => (one.text ? [one.text] : []))
      : [],
    completedOn: calendarDay(String(row.issuedOn ?? new Date().toISOString())),
    statusIndex,
    badgeImage: badgeImageFor(course, origin),
    issuerEmail: settings.senderEmail,
  });

  const signed = await signCredential(credential, issuerDid(origin));
  const final = signed.ok ? signed.credential : credential;

  await payload.update({
    collection: 'certificates',
    id: row.id as number,
    data: {
      badge: {
        statusIndex,
        salt: String(
          (
            (credential.credentialSubject as { identifier?: { salt?: string }[] })
              .identifier?.[1] ?? {}
          ).salt ?? '',
        ),
        credential: JSON.stringify(final),
        signed: signed.ok,
      },
    } as never,
    overrideAccess: true,
  });

  return { ok: true, signed: signed.ok, alreadyThere: false };
}

/** The training's own badge image, or the rosette crop until there is one. */
export function badgeImageFor(course: Row, origin: string): string {
  const image = course.badgeImage;
  if (image && typeof image === 'object' && 'url' in image) {
    return `${origin}${String((image as { url: string }).url)}`;
  }
  return `${origin}/brand/akademija/bedz-rozeta.png`;
}
