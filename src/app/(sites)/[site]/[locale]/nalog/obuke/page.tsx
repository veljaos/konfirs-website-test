import { SurveyForm } from '@/components/academy/survey-form';
import { payloadClient } from '@/lib/payload/client';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { PageHeading } from '@/components/content/page-heading';
import { currentViewer } from '@/lib/auth/viewer';
import { countSeats } from '@/lib/academy/seats';
import {
  certificatesOf,
  courseOrdersOf,
  documentsOf,
  enrolmentsOf,
  liveSessionsOf,
  resumeLesson,
  boughtTitle,
  onePerPlace,
  seatsOfOrder,
} from '@/lib/academy/data';
import { academySettings } from '@/lib/academy/settings';
import { linkedInAddUrl } from '@/lib/academy/linkedin';
import { formatDate } from '@/lib/i18n/format';
import { localePath } from '@/lib/i18n/paths';
import { refId } from '@/lib/payload/ids';
import { siteOrigin } from '@/lib/site';
import { currentInstant } from '@/lib/time/day';
import { accountContext } from '../_lib';
import { RequestPotvrda } from '@/components/academy/request-potvrda';

export const dynamic = 'force-dynamic';

/**
 * "Moje obuke": what is in progress, what is finished, what was earned.
 *
 * The documents are here rather than on a page of their own because this is
 * where somebody comes looking for them, and each one carries the three
 * things a document is for: the file, the public address that proves it, and
 * the one click that puts it on a LinkedIn profile.
 */
export default async function MyTrainingsPage({
  params,
}: {
  params: Promise<{ site: string; locale: string }>;
}) {
  const { locale } = await accountContext(params);
  const viewer = await currentViewer();
  if (!viewer) {
    redirect(`${localePath('/nalog/prijava', locale)}?dalje=${encodeURIComponent('/nalog/obuke')}`);
  }

  const t = await getTranslations('academy');
  const settings = await academySettings(locale);
  const enrolments = await enrolmentsOf(viewer.id, locale);
  const orders = await courseOrdersOf(viewer.id, locale);
  const documents = await certificatesOf(viewer.id);
  // Including the ones still in the signing queue: a training whose document
  // exists is finished, released or not.
  const everyDocument = await documentsOf(viewer.id);

  // A training whose document has been issued is finished, whatever the
  // enrolment row still says. The seminar in the seed sat under "U toku" at
  // 0 % with its Sertifikat already drawn, because attendance finishes it and
  // no lesson was ever opened.
  const withDocument = new Set(
    everyDocument
      .filter((document) => document.status !== 'failed')
      .map((document) => String(refId(document.enrolment) ?? ''))
      .filter(Boolean),
  );
  const isFinished = (row: { id?: unknown; status?: unknown }) =>
    row.status === 'completed' || withDocument.has(String(row.id));

  // How many seats each order has handed out, so a row can say it rather
  // than making somebody open the seat page to find out.
  const seatsByOrder = new Map<string, { bought: number; free: number }>();
  for (const order of orders) {
    if (order.status !== 'paid') continue;
    const rows = onePerPlace(await seatsOfOrder(order.id as string | number));
    const counted = countSeats(rows.map((row) => ({ status: row.status as never })));
    seatsByOrder.set(String(order.id), { bought: counted.bought, free: counted.free });
  }

  // Which finished trainings already have a Potvrda asked for, so the button
  // is replaced by what is happening rather than offered a second time.
  const askedFor = new Set(
    everyDocument
      .filter((document) => document.kind === 'potvrda' && document.status !== 'failed')
      .map((document) => String(refId(document.enrolment) ?? ''))
      .filter(Boolean),
  );

  // Every document of a training, by training. A finished training can have
  // two at once: a Sertifikat drawn the moment it was finished and a Potvrda
  // asked for afterwards. One line said "Potvrda čeka potpis" and nothing at
  // all about the Sertifikat, so each document now has its own line.
  const documentsByEnrolment = new Map<string, typeof everyDocument>();
  for (const document of everyDocument) {
    const key = String(refId(document.enrolment) ?? '');
    if (!key) continue;
    const rows = documentsByEnrolment.get(key) ?? [];
    rows.push(document);
    documentsByEnrolment.set(key, rows);
  }

  const active = enrolments.filter((row) => !isFinished(row));
  const finished = enrolments.filter((row) => isFinished(row));

  const surveys = finished.length
    ? await (
        await payloadClient()
      ).find({
        collection: 'courseSurveys',
        where: {
          and: [
            { kind: { equals: 'end' } },
            { enrolment: { in: finished.map((row) => Number(row.id)) } },
          ],
        },
        pagination: false,
        depth: 0,
        overrideAccess: true,
      })
    : { docs: [] };
  const surveyed = new Set(surveys.docs.map((one) => String(refId(one.enrolment) ?? '')));

  const now = currentInstant();
  const sessionsByCourse = new Map<string, Awaited<ReturnType<typeof liveSessionsOf>>>();
  for (const row of enrolments) {
    const courseId = refId(row.course);
    if (!sessionsByCourse.has(String(courseId))) {
      sessionsByCourse.set(String(courseId), await liveSessionsOf(courseId));
    }
  }

  // Where to pick up: the first unfinished lesson of the training that was
  // touched most recently. One button, at the top, because that is what a
  // person opens this page to press.
  const resumeFrom = active[0];
  const resume = resumeFrom
    ? await resumeLesson({
        enrolment: resumeFrom,
        courseId: refId(resumeFrom.course) ?? '',
        locale,
      })
    : null;
  const resumeCourse =
    resumeFrom && resumeFrom.course && typeof resumeFrom.course === 'object'
      ? (resumeFrom.course as Record<string, unknown>)
      : null;

  return (
    <div className="section">
      <div className="container-site">
        {/* The way back to the catalogue, beside the heading: the page a
            learner wants after this one is usually the next training. */}
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <PageHeading size="app">{t('myTrainings')}</PageHeading>
          <Link
            href={localePath('/kursevi', locale)}
            className="text-accent-text inline-flex items-center gap-1 text-sm font-medium hover:underline"
          >
            {t('seeAllTrainings')}
            <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
          </Link>
        </div>

        {resume && resumeCourse ? (
          <section className="border-accent bg-accent-soft mt-8 rounded-[var(--radius-lg)] border p-6">
            <p className="text-accent-text text-xs font-semibold tracking-wide uppercase">
              {t('resume')}
            </p>
            <h2 className="font-heading text-ink mt-2 text-xl font-semibold">
              {String(resumeCourse.title ?? '')}
            </h2>
            <p className="text-ink-body mt-1">
              {t('lessonOf', { current: resume.position, total: resume.total })} · {resume.title}
            </p>
            <p className="mt-4">
              <Button asChild size="hero">
                <Link
                  href={localePath(
                    `/kursevi/${String(resumeCourse.slug ?? '')}/${resume.slug}`,
                    locale,
                  )}
                >
                  {t('resumeAction')}
                </Link>
              </Button>
            </p>
          </section>
        ) : null}

        {!enrolments.length ? (
          <Alert tone="info" className="mt-8">
            <p>{t('noTrainings')}</p>
          </Alert>
        ) : null}

        {active.length ? (
          <section className="mt-10">
            <h2 className="text-2xl">{t('inProgress')}</h2>
            <ul className="mt-4 flex flex-col gap-4">
              {active.map((row) => (
                <EnrolmentRow
                  key={String(row.id)}
                  row={row}
                  locale={locale}
                  labels={{
                    progress: t('progress'),
                    done: t('finishedOn'),
                    open: t('open'),
                    carryOn: t('resumeAction'),
                    upcoming: t('upcomingSessions'),
                  }}
                  sessions={sessionsByCourse.get(String(refId(row.course))) ?? []}
                  now={now}
                />
              ))}
            </ul>
          </section>
        ) : null}

        {finished.length ? (
          <section className="mt-10">
            <h2 className="text-2xl">{t('finished')}</h2>
            <ul className="mt-4 flex flex-col gap-4">
              {finished.map((row) => (
                <EnrolmentRow
                  key={String(row.id)}
                  row={row}
                  locale={locale}
                  done
                  labels={{
                    progress: t('progress'),
                    done: t('finishedOn'),
                    open: t('open'),
                    carryOn: t('resumeAction'),
                    upcoming: t('upcomingSessions'),
                  }}
                  sessions={[]}
                  now={now}
                  extra={
                    <div className="flex flex-col gap-3">
                      <DocumentLines
                        documents={documentsByEnrolment.get(String(row.id)) ?? []}
                        locale={locale}
                      />
                      {row.status === 'completed' && !surveyed.has(String(row.id)) ? (
                        <details className="border-border rounded-[var(--radius-sm)] border p-4">
                          <summary className="min-h-6 cursor-pointer font-medium">
                            {t('surveyTitle')}
                          </summary>
                          <div className="mt-4">
                            <SurveyForm courseId={Number(refId(row.course))} />
                          </div>
                        </details>
                      ) : null}
                      {askedFor.has(String(row.id)) ? null : (
                        <div className="flex flex-col gap-1">
                          <RequestPotvrda enrolment={String(row.id)} />
                          <p className="text-small text-ink-body">{t('requestPotvrdaHint')}</p>
                        </div>
                      )}
                    </div>
                  }
                />
              ))}
            </ul>
          </section>
        ) : null}

        {orders.length ? (
          <section className="mt-10">
            <h2 className="text-2xl">{t('seatManager')}</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {orders.map((order) => {
                const paid = order.status === 'paid';
                const seats = seatsByOrder.get(String(order.id));
                const free = seats?.free ?? 0;
                return (
                  <li
                    key={String(order.id)}
                    className="border-border flex flex-col gap-3 rounded-[var(--radius-lg)] border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-medium">{boughtTitle(order)}</p>
                      <p className="text-small text-ink-body mt-1">
                        {String(order.proformaNumber ?? '')} ·{' '}
                        {t('seatsBought', { count: Number(order.seats ?? 1) })} ·{' '}
                        {paid ? t('orderPaid') : t('orderWaiting')}
                      </p>
                      {/*
                       * How many seats are still nobody's, as a badge: a
                       * warning tint while somebody has to act, green when
                       * every seat is somebody's.
                       */}
                      {seats ? (
                        <p className="mt-2">
                          {free > 0 ? (
                            <Badge tone="warning">
                              {t('seatsAssigned', { taken: seats.bought - free, of: seats.bought })}
                            </Badge>
                          ) : (
                            <Badge tone="success">{t('seatsAllAssigned')}</Badge>
                          )}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {/* Handing seats out is the thing to do here; the pro
                          forma is the thing to look at. */}
                      {paid ? (
                        <Button asChild size="sm">
                          <Link href={localePath(`/nalog/obuke/mesta/${String(order.id)}`, locale)}>
                            {t('assignSeats')}
                          </Link>
                        </Button>
                      ) : null}
                      {order.proformaNumber ? (
                        <Button asChild variant="secondary" size="sm">
                          <Link
                            href={localePath(
                              `/nalog/predracun/${String(order.proformaNumber)}`,
                              locale,
                            )}
                          >
                            {t('openProforma')}
                          </Link>
                        </Button>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}

        <section className="mt-10">
          <h2 className="font-heading text-xl">{t('myDocuments')}</h2>
          {documents.length ? (
            <ul className="mt-4 flex flex-col gap-3">
              {documents.map((document) => {
                const number = String(document.number ?? '');
                const verifyUrl = `${siteOrigin('akademija')}/provera/${number}`;
                const revoked = document.status === 'revoked';
                // Only a Sertifikat carries an Open Badge, so only a
                // Sertifikat can be added to a LinkedIn profile. A Potvrda
                // is a letter about a fact; LinkedIn has nowhere to put it.
                const sertifikat = document.kind === 'sertifikat';
                return (
                  <li
                    key={number}
                    className="border-border flex flex-col gap-3 rounded-[var(--radius-lg)] border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2">
                        <Badge>{sertifikat ? t('docKindSertifikat') : t('docKindPotvrda')}</Badge>
                        {revoked ? <Badge tone="danger">{t('revoked')}</Badge> : null}
                      </p>
                      <p className="mt-2 font-medium">{String(document.courseTitle ?? '')}</p>
                      <p className="text-small text-ink-body mt-1">
                        {number}
                        {document.issuedAt
                          ? ` · ${t('issuedOn', { date: formatDate(String(document.issuedAt), locale) })}`
                          : ''}
                      </p>
                    </div>

                    {/*
                     * One main action, the PDF, and the rest beside it. On a
                     * phone the PDF is full width and the two quieter ones
                     * share the row under it.
                     */}
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      {!revoked ? (
                        <Button asChild size="sm" className="w-full sm:w-auto">
                          <a href={`/api/akademija/dokument/${number}`}>
                            <Download aria-hidden strokeWidth={1.5} className="size-4" />
                            {t('downloadPdf')}
                          </a>
                        </Button>
                      ) : null}
                      <div className="flex gap-2">
                        <Button
                          asChild
                          variant="secondary"
                          size="sm"
                          className="flex-1 sm:flex-none"
                        >
                          <a href={verifyUrl}>{t('verifyLink')}</a>
                        </Button>
                        {!revoked && sertifikat ? (
                          <Button
                            asChild
                            variant="secondary"
                            size="sm"
                            className="flex-1 sm:flex-none"
                          >
                            <a
                              href={linkedInAddUrl({
                                name: String(document.courseTitle ?? ''),
                                number,
                                issuedAt: String(document.issuedAt ?? ''),
                                verifyUrl,
                                organisationId: settings.linkedinOrganisationId,
                              })}
                              target="_blank"
                              rel="noreferrer noopener"
                            >
                              {t('addToLinkedIn')}
                            </a>
                          </Button>
                        ) : null}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <Alert tone="info" className="mt-4">
              <p>{t('noDocuments')}</p>
            </Alert>
          )}
        </section>
      </div>
    </div>
  );
}

/**
 * The documents of one finished training, one line each.
 *
 * A training can hold two at the same time, in different states: the
 * Sertifikat that every completion earns, and a Potvrda asked for later.
 * Reading one status for both left a learner with a drawn Sertifikat
 * believing nothing had been issued.
 */
async function DocumentLines({
  documents,
  locale,
}: {
  documents: Record<string, unknown>[];
  locale: string;
}) {
  const t = await getTranslations('academy');
  if (!documents.length) return null;

  const kinds: Record<string, string> = {
    sertifikat: t('docKindSertifikat'),
    potvrda: t('docKindPotvrda'),
  };
  const states: Record<string, string> = {
    queued: t('docStatusQueued'),
    issued: t('docStatusIssued'),
    revoked: t('docStatusRevoked'),
    replaced: t('docStatusReplaced'),
    failed: t('docStatusFailed'),
  };

  return (
    <ul className="flex flex-col gap-1">
      {documents.map((document) => {
        const kind = String(document.kind ?? 'sertifikat');
        const status = String(document.status ?? 'queued');
        const number = String(document.number ?? '');
        const issued = status === 'issued' && number;
        return (
          <li key={number || `${kind}-${status}`} className="text-small text-ink-body">
            <span className="text-ink font-medium">{kinds[kind] ?? kind}</span>
            {': '}
            {states[status] ?? status}
            {document.issuedAt && status === 'issued'
              ? ` · ${formatDate(String(document.issuedAt), locale as never)}`
              : ''}
            {issued ? (
              <>
                {' · '}
                <a
                  href={`/api/akademija/dokument/${number}`}
                  className="hover:text-accent-text underline underline-offset-4"
                >
                  {t('download')}
                </a>
              </>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function EnrolmentRow({
  row,
  locale,
  labels,
  sessions,
  now,
  done: finished,
  extra,
}: {
  row: Record<string, unknown> & { id: string | number };
  locale: string;
  labels: { progress: string; open: string; carryOn: string; upcoming: string; done: string };
  sessions: Record<string, unknown>[];
  now: number;
  /** The caller may know it is finished even when the row does not say so. */
  done?: boolean;
  /** Anything that belongs under the row: the Potvrda button, for one. */
  extra?: React.ReactNode;
}) {
  const course = (typeof row.course === 'object' ? row.course : null) as Record<
    string,
    unknown
  > | null;
  const slug = String(course?.slug ?? '');
  const percent = Number(row.progress ?? 0);
  // A finished training has no bar. It was finished, and a seminar finished
  // by attendance would otherwise sit under "Završene" showing nought per
  // cent, which reads as a failure rather than as a completion.
  const done = finished === true || row.status === 'completed';
  const doneOn = typeof row.completedAt === 'string' ? row.completedAt : null;
  const soon = sessions.filter((session) => {
    const at = new Date(String(session.startsAt ?? '')).getTime();
    return Number.isFinite(at) && at > now;
  });

  return (
    /*
     * On a phone everything about the training is read first and every
     * button sits in one row under it; from `sm` the buttons move to the
     * right of the text, as they were.
     */
    <li className="border-border rounded-[var(--radius-lg)] border p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="font-medium">{String(course?.title ?? '')}</p>
          {done ? (
            <p className="mt-3 flex flex-wrap items-center gap-2">
              <Badge tone="success">{labels.done}</Badge>
              {doneOn ? (
                <span className="text-small text-ink-body">
                  {formatDate(doneOn, locale as never)}
                </span>
              ) : null}
            </p>
          ) : (
            <div className="mt-3 flex items-center gap-3">
              <div
                className="bg-surface-sunken h-2 w-40 overflow-hidden rounded-full"
                role="progressbar"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={labels.progress}
              >
                <div className="bg-accent h-full" style={{ width: `${String(percent)}%` }} />
              </div>
              <span className="text-small text-ink-body">{percent}%</span>
            </div>
          )}
        </div>
        {/*
         * Filled green is for the one thing to do next, which is carrying
         * on with a training that is not finished. A finished one is opened
         * to look at, so its button is an outline.
         */}
        <Button asChild size="sm" variant={done ? 'secondary' : 'primary'}>
          <Link href={localePath(`/kursevi/${slug}`, locale as never)}>
            {done ? labels.open : labels.carryOn}
          </Link>
        </Button>
      </div>

      {soon.length ? (
        <div className="mt-4">
          <p className="text-small text-ink-muted">{labels.upcoming}</p>
          <ul className="mt-1 flex flex-col gap-1">
            {soon.map((session) => (
              <li key={String(session.id)} className="text-small">
                {String(session.title ?? '')} ·{' '}
                {formatDate(String(session.startsAt ?? ''), locale as never)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {extra ? <div className="mt-4">{extra}</div> : null}
    </li>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  return { robots: { index: false, follow: false } };
}
