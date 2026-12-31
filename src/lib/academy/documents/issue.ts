import { createHash } from 'node:crypto';
import { payloadClient } from '@/lib/payload/client';
import { refId } from '@/lib/payload/ids';
import { billingDetails } from '@/lib/commerce/billing';
import { siteOrigin } from '@/lib/site';
import { track } from '@/lib/events/track';
import { calendarDay, dayStart, today } from '@/lib/time/day';
import type { BasePayload } from 'payload';
import { programme } from '../data';
import { editionDay, forLearner, type Learner } from '../edition';
import { objectivesOfCourse } from '../flow';
import { documentKindOf } from '../model';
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
 * Every one of them stops at `queued` and waits in "Za potpis". A completion
 * document the issuer has not signed says nothing, so there is no way to skip
 * that step. It is never issued twice for one enrolment: correcting a name is
 * a reissue, with a new number, and the old one marked as replaced.
 *
 * Only the Sertifikat is issued this way. The Potvrda is a plain business
 * document now, drawn by Liro Folio when somebody asks for one: see
 * `potvrda.ts`.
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
  /** Only a training that prints it has it, so older fingerprints stand. */
  lawAsOf?: string | null;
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
    ...(options.lawAsOf ? { lawAsOf: options.lawAsOf } : {}),
  };
}

/**
 * Which edition somebody finished, and on what day its rules were checked.
 *
 * The training may have been checked again since, for people who start
 * later. What is printed is the check of the text this person read, and
 * nothing when that cannot be told.
 */
async function editionOf(
  payload: BasePayload,
  course: Row,
  enrolment: Row,
): Promise<{ edition: string | null; lawAsOf: string | null }> {
  const learner = enrolment as Learner;
  const plan = forLearner(await programme(course.id, 'sr'), learner);
  const edition = editionDay(plan, learner, new Date().toISOString());
  if (course.lawDated !== true || !edition) return { edition, lawAsOf: null };
  const checked = typeof course.verifiedOn === 'string' ? calendarDay(course.verifiedOn) : null;
  if (checked && checked <= edition) return { edition, lawAsOf: checked };
  const earlier = await payload.findVersions({
    collection: 'courses',
    where: {
      and: [
        { parent: { equals: course.id } },
        { 'version._status': { equals: 'published' } },
        { 'version.verifiedOn': { less_than_equal: dayStart(edition).toISOString() } },
      ],
    },
    sort: '-updatedAt',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const day = earlier.docs[0]?.version.verifiedOn;
  return { edition, lawAsOf: day ? calendarDay(day) : null };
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

  // One document is automatic, and it is the Sertifikat. The Potvrda is a
  // plain business document now, drawn by Liro Folio when somebody asks for
  // one, so finishing a training never produces it.
  if (documentKindOf(course.documentKind) === 'none') {
    return [{ ok: false, reason: 'no-document' }];
  }

  return [await issueDocument({ ...options, kind: 'sertifikat' })];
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

  if (documentKindOf(courseSr.documentKind) === 'none') {
    return { ok: false, reason: 'no-document' };
  }
  const kind = 'sertifikat' as const;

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

  // Every Sertifikat waits in "Za potpis". It used to be a choice on the
  // training, and a training with it turned off released an unsigned PDF that
  // said "Dokument važi". A document the issuer has not signed says nothing,
  // so there is no longer a way to turn it off.
  const needsSignature = true;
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

  // What was taught is said in the training's own objectives. The older
  // list of topics stands in for a training that has none yet.
  const goals = (await objectivesOfCourse(payload, Number(courseId), 'sr')).map(
    (one) => one.statement,
  );
  const taught = goals.length ? goals : topics(courseSr.topics);
  const { edition, lawAsOf } = await editionOf(payload, courseSr, enrolment);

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
      topics: taught.map((text) => ({ text })),
      edition,
      lawAsOf,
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

  // The badge before the drawing, not after it. The Sertifikat carries its
  // Open Badge inside the PDF, and a signature covers the bytes of the file,
  // so anything put in afterwards is either outside the signature or breaks
  // it. The credential is complete by now: the number, the holder and the
  // training are all decided.
  const { prepareBadge } = await import('../badges/issue');
  await prepareBadge(created.id).catch(() => undefined);
  const withBadge = (await payload
    .findByID({ collection: 'certificates', id: created.id, depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as Row | null;
  const credential = (withBadge?.badge as { credential?: unknown } | undefined)?.credential;
  const attachments =
    typeof credential === 'string' && credential
      ? [{ name: `${number}.json`, data: Buffer.from(credential, 'utf8').toString('base64') }]
      : undefined;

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
      lawAsOf,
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
      topics: taught,
      ...(lawAsOf ? { lawAsOf } : {}),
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
      attachments,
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
