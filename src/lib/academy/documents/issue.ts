import QRCode from 'qrcode';
import { payloadClient } from '@/lib/payload/client';
import { refId, relationId } from '@/lib/payload/ids';
import { billingDetails } from '@/lib/commerce/billing';
import { formatDate } from '@/lib/i18n/format';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locales';
import { siteOrigin } from '@/lib/site';
import { track } from '@/lib/events/track';
import { calendarDay, today } from '@/lib/time/day';
import { academySettings } from '../settings';
import { builtInTemplate, renderDocument } from './render';
import { contentHash, fileHash } from './pades';

/**
 * Issuing a completion document.
 *
 * The row is written first, because the row is what gives the document its
 * number, and the number is printed on the document and encoded in the QR on
 * it. Then the PDF is drawn, then its hashes are stored. A document that
 * needs the qualified signature stops there, as `queued`, and waits in "Za
 * potpis"; one that does not is issued on the spot.
 *
 * It is never issued twice for one enrolment. Correcting a name is a
 * reissue: a new number, and the old one marked as replaced, because a
 * document that was handed out cannot be edited after the fact.
 */

export type IssueOutcome =
  | { ok: true; id: number; number: string; alreadyThere: boolean; needsSignature: boolean }
  | { ok: false; reason: 'no-document' | 'engine' | 'not-finished'; detail?: string };

type Row = Record<string, unknown> & { id: number | string };

async function qrFor(url: string): Promise<Buffer> {
  // Drawn here and not in the template: a template is a design, a QR is data.
  return Buffer.from(
    await QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M' }),
    'utf8',
  );
}

export async function issueDocument(options: {
  enrolmentId: number;
  locale?: Locale;
  /** A reissue after a corrected name: which document this one replaces. */
  replaces?: number | null;
  holderName?: string | null;
}): Promise<IssueOutcome> {
  const payload = await payloadClient();
  const locale = options.locale ?? DEFAULT_LOCALE;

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
  const course = (await payload.findByID({
    collection: 'courses',
    id: courseId,
    locale,
    depth: 0,
    overrideAccess: true,
  })) as unknown as Row;

  const kind = String(course.documentKind ?? 'none');
  if (kind !== 'potvrda' && kind !== 'sertifikat') return { ok: false, reason: 'no-document' };

  const user = (await payload.findByID({
    collection: 'users',
    id: userId,
    depth: 0,
    overrideAccess: true,
  })) as unknown as Row;

  const settings = await academySettings(locale);
  const billing = await billingDetails();
  const day = today();
  const finishedOn =
    typeof enrolment.finishedAt === 'string' ? calendarDay(enrolment.finishedAt) : day;

  // A Potvrda always carries the qualified signature: that is what it is. A
  // Sertifikat carries one when its training says so.
  const needsSignature = kind === 'potvrda' || course.requireSignature === true;
  const holderName = (options.holderName ?? String(user.name ?? user.email ?? '')).trim();
  const templateId = kind === 'sertifikat' ? relationId(course.certificateTemplate) : null;

  const topics = Array.isArray(course.topics)
    ? (course.topics as { topic?: unknown; text?: unknown }[]).flatMap((row) => {
        const value = row.topic ?? row.text;
        return typeof value === 'string' && value ? [value] : [];
      })
    : [];

  const created = (await payload.create({
    collection: 'certificates',
    data: {
      kind,
      user: userId,
      course: courseId,
      enrolment: options.enrolmentId,
      holderName,
      courseTitle: String(course.title ?? ''),
      hours: typeof course.hours === 'number' ? course.hours : null,
      topics: topics.map((text) => ({ text })),
      issuedOn: day,
      status: 'queued',
      needsSignature,
      ...(templateId ? { template: templateId } : {}),
      ...(options.replaces ? { replaces: options.replaces } : {}),
    },
    overrideAccess: true,
  })) as unknown as Row;

  const number = String(created.number);
  const verifyUrl = `${siteOrigin('akademija')}/provera/${number}`;
  const files: Record<string, Buffer> = { 'qr.svg': await qrFor(verifyUrl) };

  let source = await builtInTemplate(kind === 'potvrda' ? 'potvrda' : 'sertifikat');
  let accent: string | null = null;
  if (templateId) {
    const template = (await payload
      .findByID({
        collection: 'certificateTemplates',
        id: templateId,
        depth: 1,
        overrideAccess: true,
      })
      .catch(() => null)) as unknown as Row | null;
    if (typeof template?.source === 'string' && template.source.trim()) source = template.source;
    if (typeof template?.accent === 'string') accent = template.accent;
  }

  const rendered = await renderDocument({
    source,
    standard: kind === 'potvrda' ? 'a-2b' : null,
    files,
    data: {
      number,
      holderName,
      trainingTitle: String(course.title ?? ''),
      kindWord: course.kind === 'seminar' ? 'seminaru' : course.kind === 'kurs' ? 'kursu' : 'obuci',
      hours: typeof course.hours === 'number' ? course.hours : null,
      finishedOn: formatDate(`${finishedOn}T00:00:00.000Z`, locale),
      score: typeof enrolment.score === 'number' ? enrolment.score : null,
      topics,
      issuerAddress: [billing.address, billing.city].filter(Boolean).join(', '),
      issuerPib: billing.pib ?? '',
      issuerMb: billing.mb ?? '',
      signatureName: settings?.signatureName ?? '',
      signatureTitle: settings?.signatureTitle ?? '',
      verifyUrl: verifyUrl.replace(/^https?:\/\//, ''),
      qr: 'qr.svg',
      ...(accent ? { accent } : {}),
    },
  });

  if (!rendered.ok) {
    // The row stays, marked failed, with the compiler's message on it: a
    // document that would not draw is something to look at, not something to
    // lose silently.
    await payload.update({
      collection: 'certificates',
      id: created.id,
      data: {
        status: 'failed',
        renderError:
          rendered.reason === 'not-configured'
            ? 'The document engine is not configured (AKADEMIJA_TYPST_URL).'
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
      name: `${number}${needsSignature ? '-nepotpisano' : ''}.pdf`,
      mimetype: 'application/pdf',
      size: rendered.pdf.byteLength,
    },
    overrideAccess: true,
  });

  await payload.update({
    collection: 'certificates',
    id: created.id,
    data: {
      unsignedFile: file.id,
      contentSha256: contentHash(rendered.pdf),
      ...(needsSignature
        ? { status: 'queued' }
        : {
            status: 'issued',
            file: file.id,
            sha256: fileHash(rendered.pdf),
            issuedAt: new Date().toISOString(),
          }),
    },
    overrideAccess: true,
  });

  if (options.replaces) {
    await payload.update({
      collection: 'certificates',
      id: options.replaces,
      data: { status: 'replaced' },
      overrideAccess: true,
    });
  }

  await track({
    kind: 'certificate_issued',
    site: 'akademija',
    meta: { number, kind, signature: needsSignature },
  });

  return { ok: true, id: Number(created.id), number, alreadyThere: false, needsSignature };
}
