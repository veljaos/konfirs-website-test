import { createHash } from 'node:crypto';
import { payloadClient } from '@/lib/payload/client';
import { refId } from '@/lib/payload/ids';
import { billingDetails } from '@/lib/commerce/billing';
import { siteOrigin } from '@/lib/site';
import { track } from '@/lib/events/track';
import { calendarDay, today } from '@/lib/time/day';
import { academySettings } from '../settings';
import { fingerprint, canonicalJson } from './canonical';
import { documentNumber } from './numbers';
import {
  DOCUMENT_LANGUAGES,
  renderDocument,
  type DocumentLanguage,
  type DocumentKind,
} from './worker';

/**
 * Issuing a completion document.
 *
 * The row comes first, because the row is what gives the document its number,
 * and the number is printed on every language version and encoded in the QR
 * on it. Then each language is drawn: one document, one number, three PDFs,
 * each with its own fingerprint, because each is its own file.
 *
 * A document that needs the qualified signature stops at `queued` and waits
 * in "Za potpis"; one that does not is issued on the spot. It is never issued
 * twice for one enrolment: correcting a name is a reissue, with a new number,
 * and the old one marked as replaced.
 */

export type IssueOutcome =
  | { ok: true; id: number; number: string; alreadyThere: boolean; needsSignature: boolean }
  | { ok: false; reason: 'no-document' | 'engine' | 'not-finished'; detail?: string };

type Row = Record<string, unknown> & { id: number | string };

const KIND_FOR_WORKER: Record<string, DocumentKind> = {
  sertifikat: 'certificate',
  potvrda: 'confirmation',
};

function fileHash(bytes: Buffer | Uint8Array): string {
  return createHash('sha256').update(bytes).digest('hex');
}

/** The data one language version prints, in the order the fingerprint sees it. */
export function printedData(options: {
  kind: 'sertifikat' | 'potvrda';
  lang: DocumentLanguage;
  number: string;
  name: string;
  course: string;
  completedOn: string;
  issuedOn: string;
  hours: number;
  place: string;
}): Record<string, string | number> {
  return {
    type: options.kind === 'sertifikat' ? 'certificate' : 'confirmation',
    lang: options.lang,
    number: options.number,
    name: options.name,
    course: options.course,
    completedOn: options.completedOn,
    durationHours: options.hours,
    place: options.place,
    issuedOn: options.issuedOn,
  };
}

/**
 * Every document this training gives, issued.
 *
 * A training says Potvrda, Sertifikat, both or none. Both is the usual case:
 * the Sertifikat is the one a learner shows, the Potvrda is the formal one,
 * and they are two documents with two numbers.
 */
export async function issueDocuments(options: {
  enrolmentId: number;
  replaces?: number | null;
  holderName?: string | null;
}): Promise<IssueOutcome[]> {
  const payload = await payloadClient();
  const enrolment = (await payload.findByID({
    collection: 'enrolments',
    id: options.enrolmentId,
    depth: 0,
    overrideAccess: true,
  })) as unknown as Row;
  const course = (await payload.findByID({
    collection: 'courses',
    id: refId(enrolment.course),
    locale: 'sr',
    depth: 0,
    overrideAccess: true,
  })) as unknown as Row;

  const asked = String(course.documentKind ?? 'none');
  const kinds: ('sertifikat' | 'potvrda')[] =
    asked === 'both'
      ? ['sertifikat', 'potvrda']
      : asked === 'sertifikat' || asked === 'potvrda'
        ? [asked]
        : [];
  if (!kinds.length) return [{ ok: false, reason: 'no-document' }];

  const out: IssueOutcome[] = [];
  for (const kind of kinds) out.push(await issueDocument({ ...options, kind }));
  return out;
}

export async function issueDocument(options: {
  enrolmentId: number;
  /** Which of the training's documents this call issues. */
  kind?: 'sertifikat' | 'potvrda';
  /** A reissue after a corrected name: which document this one replaces. */
  replaces?: number | null;
  holderName?: string | null;
}): Promise<IssueOutcome> {
  const payload = await payloadClient();

  const enrolment = (await payload.findByID({
    collection: 'enrolments',
    id: options.enrolmentId,
    depth: 0,
    overrideAccess: true,
  })) as unknown as Row;

  if (!options.replaces) {
    const existing = await payload.find({
      collection: 'certificates',
      where: {
        and: [
          { enrolment: { equals: options.enrolmentId } },
          { status: { not_in: ['replaced', 'failed'] } },
          ...(options.kind ? [{ kind: { equals: options.kind } }] : []),
        ],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const already = existing.docs[0] as Row | undefined;
    if (already) {
      return {
        ok: true,
        id: Number(already.id),
        number: String(already.number),
        alreadyThere: true,
        needsSignature: already.status === 'queued',
      };
    }
  }

  const courseId = refId(enrolment.course);
  const userId = refId(enrolment.user);

  // The training in both languages it is written in. Cyrillic is
  // transliterated by the worker, which also carries the rules for it.
  const [courseSr, courseEn] = (await Promise.all([
    payload.findByID({
      collection: 'courses',
      id: courseId,
      locale: 'sr',
      depth: 0,
      overrideAccess: true,
    }),
    payload
      .findByID({
        collection: 'courses',
        id: courseId,
        locale: 'en',
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null),
  ])) as unknown as [Row, Row | null];

  const asked = String(courseSr.documentKind ?? 'none');
  const kind =
    options.kind ??
    (asked === 'sertifikat' || asked === 'potvrda'
      ? (asked as 'sertifikat' | 'potvrda')
      : asked === 'both'
        ? 'sertifikat'
        : null);
  if (kind === null) return { ok: false, reason: 'no-document' };

  const user = (await payload.findByID({
    collection: 'users',
    id: userId,
    depth: 0,
    overrideAccess: true,
  })) as unknown as Row;

  const settings = await academySettings();
  const billing = await billingDetails();
  const day = today();
  const completedOn =
    typeof enrolment.completedAt === 'string'
      ? calendarDay(enrolment.completedAt)
      : typeof enrolment.finishedAt === 'string'
        ? calendarDay(enrolment.finishedAt)
        : day;

  // A Potvrda always carries the qualified signature: that is what it is. A
  // Sertifikat carries one when its training says so.
  const needsSignature = kind === 'potvrda' || courseSr.requireSignature === true;
  const holderName = (options.holderName ?? String(user.name ?? user.email ?? '')).trim();
  const hours = typeof courseSr.hours === 'number' ? courseSr.hours : 0;
  const place = settings.place;

  const topics = (field: unknown): string[] =>
    Array.isArray(field)
      ? (field as { topic?: unknown; text?: unknown }[]).flatMap((row) => {
          const value = row.topic ?? row.text;
          return typeof value === 'string' && value ? [value] : [];
        })
      : [];

  const number = documentNumber({
    kind,
    enrolmentId: options.enrolmentId,
    holderName,
    courseId,
    completedOn,
  });

  const created = (await payload.create({
    collection: 'certificates',
    data: {
      number,
      kind,
      user: userId,
      course: courseId,
      enrolment: options.enrolmentId,
      holderName,
      courseTitle: String(courseSr.title ?? ''),
      hours: hours || null,
      topics: topics(courseSr.topics).map((text) => ({ text })),
      issuedOn: day,
      locale: (DOCUMENT_LANGUAGES as readonly string[]).includes(String(user.documentLocale))
        ? (user.documentLocale as DocumentLanguage)
        : 'sr-Latn',
      status: 'queued',
      needsSignature,
      ...(options.replaces ? { replaces: options.replaces } : {}),
    },
    overrideAccess: true,
  })) as unknown as Row;

  const verifyUrl = `${siteOrigin('akademija')}/provera/${number}`;
  const versions: Record<string, unknown>[] = [];

  for (const lang of DOCUMENT_LANGUAGES) {
    const courseTitle =
      lang === 'en' && typeof courseEn?.title === 'string' && courseEn.title
        ? courseEn.title
        : String(courseSr.title ?? '');

    const printed = printedData({
      kind,
      lang,
      number,
      name: String(user.name ?? holderName),
      course: courseTitle,
      completedOn,
      issuedOn: day,
      hours,
      place,
    });
    const hash = fingerprint(printed);

    const data: Record<string, unknown> = {
      name: holderName,
      nameCyrl: typeof user.nameCyrl === 'string' && user.nameCyrl ? user.nameCyrl : undefined,
      gender: user.grammaticalGender === 'f' ? 'f' : 'm',
      course: String(courseSr.title ?? ''),
      'course_sr-Cyrl': undefined,
      course_en: typeof courseEn?.title === 'string' ? courseEn.title : undefined,
      hours,
      completedOn,
      issuedOn: day,
      place,
      lecturer: settings.lecturer,
      topics: topics(courseSr.topics),
      topics_en: topics(courseEn?.topics),
      number,
      hash,
      url: verifyUrl.replace(/^https?:\/\//, '').replace(`/${number}`, ''),
      issuerAddress: [billing.address, billing.city].filter(Boolean).join(', '),
    };

    const rendered = await renderDocument({
      kind: KIND_FOR_WORKER[kind] as DocumentKind,
      lang,
      data,
    });
    if (!rendered.ok) {
      await payload.update({
        collection: 'certificates',
        id: created.id,
        data: {
          status: 'failed',
          renderError:
            rendered.reason === 'not-configured'
              ? 'The document worker is not configured (AKADEMIJA_DOCUMENTS_URL).'
              : (rendered.detail ?? rendered.reason),
        },
        overrideAccess: true,
      });
      return { ok: false, reason: 'engine', detail: rendered.detail };
    }

    const file = await payload.create({
      collection: 'certificateFiles',
      data: { sha256: fileHash(rendered.pdf) },
      file: {
        data: rendered.pdf,
        name: `${number}-${lang}${needsSignature ? '-nepotpisano' : ''}.pdf`,
        mimetype: 'application/pdf',
        size: rendered.pdf.byteLength,
      },
      overrideAccess: true,
    });

    versions.push({
      lang,
      fingerprint: hash,
      canonicalJson: canonicalJson(printed),
      unsignedFile: file.id,
      ...(needsSignature
        ? { signed: false }
        : { file: file.id, fileSha256: fileHash(rendered.pdf), signed: false }),
    });
  }

  await payload.update({
    collection: 'certificates',
    id: created.id,
    data: {
      versions,
      ...(needsSignature
        ? { status: 'queued' }
        : { status: 'issued', issuedAt: new Date().toISOString() }),
    },
    overrideAccess: true,
  });

  // A Sertifikat that needs no signature is released as it is drawn, so its
  // badge is made here; one that waits for the signature gets its badge when
  // the signed file comes back.
  if (!needsSignature && kind === 'sertifikat') {
    const { issueBadge } = await import('../badges/issue');
    await issueBadge(created.id).catch(() => undefined);
  }

  await track({
    kind: 'certificate_issued',
    site: 'akademija',
    meta: { documentKind: kind, needsSignature },
  }).catch(() => undefined);

  return {
    ok: true,
    id: Number(created.id),
    number,
    alreadyThere: false,
    needsSignature,
  };
}
