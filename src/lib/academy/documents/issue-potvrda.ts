import { createHash } from 'node:crypto';
import { payloadClient } from '@/lib/payload/client';
import { billingDetails } from '@/lib/commerce/billing';
import { renderInvoice } from '@/lib/commerce/folio';
import { refId } from '@/lib/payload/ids';
import { siteOrigin } from '@/lib/site';
import { track } from '@/lib/events/track';
import { calendarDay, today } from '@/lib/time/day';
import { formatDate } from '@/lib/i18n/format';
import { academySettings } from '../settings';
import { canonicalJson, fingerprint } from './canonical';
import { documentNumber } from './numbers';
import { potvrdaAssets, potvrdaDocument } from './potvrda';
import type { IssueOutcome } from './issue';

type Row = Record<string, unknown> & { id: number | string };

/**
 * `01.12.2026.`, the way everything the site writes prints a day.
 *
 * Liro Folio keeps its own formats for the documents it composes itself.
 * This one it draws from what we send, and what we send is already written
 * out, so it is written out the way the rest of the platform writes a date.
 */
export function printDay(day: string): string {
  return formatDate(`${calendarDay(day)}T00:00:00`, 'sr');
}

/**
 * `19.12.2026. godine`, for a sentence rather than a field.
 *
 * It used to be `17. decembra 2026. godine`, with the month written out in
 * the genitive. Veljko's decision in round 7b is one date form everywhere,
 * and a Serbian document writes `dana 19.12.2026. godine` without blinking.
 */
export function dayInWords(day: string): string {
  return `${printDay(day)} godine`;
}

/**
 * The Potvrda o završenoj obuci, made because somebody asked for one.
 *
 * It is not a Sertifikat with a different frame. A Sertifikat is the thing
 * that is shown: designed, drawn by the worker, in three languages. This is
 * the thing a bank or an employer asks for: a plain business document in
 * Serbian latinica, drawn by Liro Folio, saying that a named person finished
 * a named training on a named day. One training, one Potvrda; asking twice
 * gives back the one already made.
 *
 * It goes through the same queue as the Sertifikat and is released when
 * Veljko signs it, because an unsigned certificate of a fact is a claim
 * nobody has stood behind.
 */
export async function issuePotvrda(options: {
  enrolmentId: number | string;
  /** Who asked. Only the holder and staff may. */
  requestedBy?: number | string | null;
}): Promise<IssueOutcome> {
  const payload = await payloadClient();

  const enrolment = (await payload
    .findByID({
      collection: 'enrolments',
      id: options.enrolmentId,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)) as unknown as Row | null;
  if (!enrolment) return { ok: false, reason: 'not-finished' };
  if (enrolment.status !== 'completed') return { ok: false, reason: 'not-finished' };

  const existing = await payload.find({
    collection: 'certificates',
    where: {
      and: [
        { enrolment: { equals: options.enrolmentId } },
        { kind: { equals: 'potvrda' } },
        { status: { not_equals: 'replaced' } },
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
      needsSignature: true,
    };
  }

  const userId = refId(enrolment.user);
  const courseId = refId(enrolment.course);
  if (!userId || !courseId) return { ok: false, reason: 'not-finished' };

  const [user, course] = (await Promise.all([
    payload.findByID({ collection: 'users', id: userId, depth: 0, overrideAccess: true }),
    payload.findByID({
      collection: 'courses',
      id: courseId,
      locale: 'sr',
      depth: 0,
      overrideAccess: true,
    }),
  ])) as unknown as [Row, Row];

  const settings = await academySettings();
  const billing = await billingDetails();
  const day = today();
  const completedOn =
    typeof enrolment.completedAt === 'string'
      ? calendarDay(enrolment.completedAt)
      : typeof enrolment.finishedAt === 'string'
        ? calendarDay(enrolment.finishedAt)
        : day;

  const holderName = String(user.name ?? user.email ?? '').trim();
  const hours = typeof course.hours === 'number' ? course.hours : null;
  const topics = Array.isArray(course.topics)
    ? (course.topics as { text?: unknown }[]).flatMap((row) =>
        typeof row.text === 'string' && row.text ? [row.text] : [],
      )
    : [];

  const number = documentNumber({
    kind: 'potvrda',
    enrolmentId: options.enrolmentId,
    holderName,
    courseId,
    completedOn,
    prefix: settings.numberPrefix,
  });

  const created = (await payload.create({
    collection: 'certificates',
    data: {
      number,
      kind: 'potvrda',
      user: userId,
      course: courseId,
      // A number, not the string a form field hands over: Payload refuses a
      // relationship it cannot read as an id.
      enrolment: Number(options.enrolmentId),
      holderName,
      courseTitle: String(course.title ?? ''),
      hours: hours ?? null,
      topics: topics.map((text) => ({ text })),
      issuedOn: day,
      locale: 'sr-Latn',
      status: 'queued',
      needsSignature: true,
      requestedAt: new Date().toISOString(),
    } as never,
    overrideAccess: true,
  })) as unknown as Row;

  const verifyUrl = `${siteOrigin('akademija')}/provera/${number}`;
  const assets = await potvrdaAssets(verifyUrl);

  const document = potvrdaDocument({
    number,
    issuedOn: printDay(day),
    issuedOnWords: dayInWords(day),
    holderName,
    gender: user.grammaticalGender === 'f' ? 'f' : 'm',
    courseTitle: String(course.title ?? ''),
    completedOn: printDay(completedOn),
    hours,
    topics,
    place: settings.place,
    billing,
    senderEmail: settings.senderEmail,
    signatory: settings.signatureName,
    signatoryRole: 'direktor',
    verifyUrl: verifyUrl.replace(/^https?:\/\//, '').replace(`/${number}`, ''),
    withNumber: settings.potvrdaNumbered,
    signatureBox: settings.signatureBox,
    logo: assets.logo,
    qr: assets.qr,
  });

  const rendered = await renderInvoice(document);
  if (!rendered.ok) {
    await payload.update({
      collection: 'certificates',
      id: created.id,
      data: {
        status: 'failed',
        renderError:
          rendered.reason === 'not-configured'
            ? 'Liro Folio nije podešen (LIRO_FOLIO_URL).'
            : (rendered.detail ?? rendered.reason),
      } as never,
      overrideAccess: true,
    });
    return { ok: false, reason: 'engine', detail: rendered.detail };
  }

  // What was printed, kept with the document: the same fingerprint the
  // Sertifikat carries, so the verification page judges both the same way.
  const printed = {
    type: 'confirmation',
    number,
    name: holderName,
    course: String(course.title ?? ''),
    completedOn,
    issuedOn: day,
    hours: hours ?? 0,
    place: settings.place,
    lang: 'sr-Latn',
  };
  const hash = fingerprint(printed);

  const file = await payload.create({
    collection: 'certificateFiles',
    data: { sha256: createHash('sha256').update(rendered.pdf).digest('hex') },
    file: {
      data: rendered.pdf,
      name: `${number}-sr-Latn-nepotpisano.pdf`,
      mimetype: 'application/pdf',
      size: rendered.pdf.byteLength,
    },
    overrideAccess: true,
  });

  await payload.update({
    collection: 'certificates',
    id: created.id,
    data: {
      versions: [
        {
          lang: 'sr-Latn',
          fingerprint: hash,
          canonicalJson: canonicalJson(printed),
          unsignedFile: file.id,
          signed: false,
        },
      ],
      status: 'queued',
    } as never,
    overrideAccess: true,
  });

  await track({
    kind: 'certificate_issued',
    site: 'akademija',
    meta: { documentKind: 'potvrda', onRequest: true },
  }).catch(() => undefined);

  return {
    ok: true,
    id: Number(created.id),
    number,
    alreadyThere: false,
    needsSignature: true,
  };
}
