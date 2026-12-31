import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { ExamRunner } from '@/components/academy/exam-runner';
import { ExamStart } from '@/components/academy/exam-start';
import { LessonShell } from '@/components/academy/lesson-shell';
import { ProctorGate } from '@/components/academy/proctor-gate';
import { currentViewer } from '@/lib/auth/viewer';
import { enrolmentFor, trainingBySlug } from '@/lib/academy/data';
import { certificateFor } from '@/lib/academy/data';
import { linkedInAddUrl } from '@/lib/academy/linkedin';
import { academySettings } from '@/lib/academy/settings';
import {
  answersOf,
  attemptsOf,
  overdue,
  reviewAttempt,
  secondsLeft,
  shownQuestions,
  testOf,
} from '@/lib/academy/exam/attempt';
import { formatDate, formatDay } from '@/lib/i18n/format';
import { holidayList } from '@/lib/payload/queries';
import { addWorkingDays } from '@/lib/time/working-days';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { relationId } from '@/lib/payload/ids';
import { requireRoute } from '@/lib/routes';
import { isSiteKey, siteOrigin } from '@/lib/site';
import { calendarDay, currentInstant } from '@/lib/time/day';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('academy');
  // A test page is for one person and is never indexed.
  return { title: t('testTitle'), robots: { index: false, follow: false } };
}

/**
 * The final test of one training.
 *
 * The page has four states and picks between them from the database, never
 * from a query parameter: an attempt is running, the attempts are spent, a
 * graded attempt is waiting to be read, or a new attempt may be started. A
 * watched test has a fifth state before all of them, the consent and the
 * checks, which is its own component.
 *
 * It is read in the same focused shell as a lesson, in a single column of
 * about 720 px: somebody about to sit an exam is not browsing, and the
 * marketing header offered them the catalogue and the blog on the way in.
 */
export default async function ExamPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string }>;
}) {
  const { site, locale, slug } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'ispit');

  const t = await getTranslations('academy');
  const course = await trainingBySlug(slug, locale, site);
  if (!course) notFound();

  const testId = relationId(course.finalTest);
  if (testId === null) notFound();

  const test = await testOf({ testId, locale });
  if (!test || (test as { _status?: string })._status === 'draft') notFound();

  const trainingHref = localePath(`/kursevi/${slug}`, locale);
  const trainingTitle = String(course.title ?? t('backToTraining'));
  const viewer = await currentViewer();
  const title = String(test.title ?? t('testTitle'));

  const shell = { backHref: trainingHref, backLabel: trainingTitle, title };

  if (!viewer) {
    return (
      <Shell {...shell}>
        <Button asChild size="hero">
          <Link href={localePath(`/prijava?next=/ispit/${slug}`, locale)}>{t('signInFirst')}</Link>
        </Button>
      </Shell>
    );
  }

  const enrolment = await enrolmentFor(viewer.id, course.id);
  if (!enrolment) {
    return (
      <Shell {...shell}>
        <Alert tone="info">
          <p>{t('enrolledOnly')}</p>
        </Alert>
        <Button asChild size="hero" className="mt-4">
          <Link href={trainingHref}>{t('backToTraining')}</Link>
        </Button>
      </Shell>
    );
  }

  const now = currentInstant();
  const attempts = await attemptsOf({ testId, userId: viewer.id });
  const running = attempts.find((row) => row.status === 'started' && !overdue(row, now));
  const level = Number(test.proctoring ?? 0);
  const allowed = Math.max(1, Number(test.attemptsAllowed ?? 1));
  const spent = attempts.filter((row) => row.status !== 'started').length;
  const passMark = Number(test.passMark ?? 70);
  const left = Math.max(0, allowed - spent);

  const settings = await academySettings(locale);

  // A watched attempt that is running does not simply reappear: reloading the
  // page drops the camera and the screen share, and handing the questions
  // back without them would turn a watched test into an unwatched one. The
  // gate asks for both again and resumes the same attempt, and the reload is
  // recorded as something a person reads afterwards.
  if (running && level > 0) {
    return (
      <Shell {...shell}>
        <ProctorGate
          testId={testId}
          courseId={Number(course.id)}
          level={level === 2 ? 2 : 1}
          consent={settings?.proctoringConsent ?? null}
          retentionDays={settings?.retentionDays ?? null}
          sebHref={level === 2 ? `/api/akademija/ispit/${testId}/seb` : null}
          resuming
        />
      </Shell>
    );
  }

  if (running) {
    return (
      <Shell {...shell}>
        <ExamRunner
          attemptId={Number(running.id)}
          testId={testId}
          questions={shownQuestions(test, running)}
          oneAtATime={test.oneAtATime === true}
          secondsLeft={secondsLeft(running, now)}
          saved={answersOf(running)}
          resultHref={localePath(`/ispit/${slug}`, locale)}
        />
      </Shell>
    );
  }

  const graded = attempts.find((row) => row.status !== 'started');

  // Passing the final exam of a training that issues a Sertifikat is the
  // end of the training, so it gets its own panel rather than a line in the
  // result card: what was scored, what the document is, and what happens to
  // it next. The certificate is not valid until Veljko signs it, so the
  // panel says so, and the download and the LinkedIn button appear only
  // once it is issued.
  const passedForDocument =
    graded?.passed === true &&
    graded.status !== 'review' &&
    graded.status !== 'annulled' &&
    String(course.documentKind ?? 'none') === 'sertifikat';
  const signBy = graded?.submittedAt
    ? formatDay(
        addWorkingDays(
          calendarDay(String(graded.submittedAt)),
          settings?.signingDays ?? 3,
          (await holidayList(locale)).days,
        ),
        locale,
      )
    : '';
  const signing = settings?.signingNote
    ? settings.signingNote
        .replaceAll('{{datum}}', signBy)
        .replaceAll('{{radnih_dana}}', String(settings.signingDays))
    : t('examSigningDefault', { date: signBy });

  const document = passedForDocument
    ? await certificateFor({ userId: viewer.id, courseId: course.id })
    : null;

  return (
    <Shell {...shell}>
      {graded ? (
        <ResultCard
          date={
            graded.submittedAt || graded.startedAt
              ? formatDate(String(graded.submittedAt ?? graded.startedAt), locale)
              : null
          }
          score={Number(graded.score ?? 0)}
          status={
            graded.status === 'review'
              ? 'review'
              : graded.status === 'annulled'
                ? 'annulled'
                : graded.passed
                  ? 'passed'
                  : 'failed'
          }
          badge={t(
            graded.status === 'review'
              ? 'testBadgeReview'
              : graded.status === 'annulled'
                ? 'testBadgeAnnulled'
                : graded.passed
                  ? 'testBadgePassed'
                  : 'testBadgeFailed',
          )}
          sentence={
            graded.status === 'review'
              ? t('testUnderReview')
              : graded.status === 'annulled'
                ? t('testAnnulled')
                : graded.passed
                  ? t('testPassedWith', { percent: passMark })
                  : left > 0
                    ? `${t('testFailedWith', { percent: passMark })} ${t('testAttemptsLeft', { count: left })}.`
                    : `${t('testFailedWith', { percent: passMark })} ${t('testNoAttemptsLeft')}`
          }
          attemptLabel={t('testAttemptOn')}
          scoreLabel={t('testResult')}
        />
      ) : null}

      {passedForDocument ? (
        <section className="border-success bg-success-soft mt-6 rounded-[var(--radius-lg)] border p-5">
          <h2 className="font-heading text-xl">{t('examPassedTitle')}</h2>
          <p className="text-ink-body mt-2">
            {t('examPassedBody', { score: Number(graded?.score ?? 0) })}
          </p>
          <p className="text-ink-body mt-2">{signing}</p>

          {document?.status === 'issued' && document.number ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild size="sm">
                <a href={`/api/akademija/dokument/${document.number}`}>{t('downloadPdf')}</a>
              </Button>
              <Button asChild variant="secondary" size="sm">
                <a
                  href={linkedInAddUrl({
                    name: String(course.title ?? ''),
                    number: document.number,
                    issuedAt: document.issuedOn ?? '',
                    verifyUrl: `${siteOrigin(site)}${localePath(`/provera/${document.number}`, locale)}`,
                    organisationId: settings?.linkedinOrganisationId ?? null,
                  })}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {t('addToLinkedIn')}
                </a>
              </Button>
            </div>
          ) : document?.number ? (
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button asChild variant="secondary" size="sm">
                <a
                  href={`/api/akademija/dokument/${document.number}/pregled`}
                  target="_blank"
                  rel="noreferrer noopener"
                >
                  {t('examPreviewDocument')}
                </a>
              </Button>
              <span className="border-warning bg-warning-soft text-ink rounded-full border px-2 py-0.5 text-xs font-medium">
                {t('examPreviewBadge')}
              </span>
            </div>
          ) : null}
        </section>
      ) : null}

      {graded && test.showAnswers && graded.status !== 'review' ? (
        <section className="mt-10">
          <h2 className="font-heading text-xl">{t('testShowAnswers')}</h2>
          <ol className="mt-4 flex flex-col gap-6">
            {reviewAttempt({ test, attempt: graded, showAnswers: true }).map((row) => (
              <li key={row.position}>
                <p className="font-medium">{row.prompt}</p>
                <p className="text-small text-ink-body mt-1">
                  {t('testYourAnswer')}: {row.given || '-'}
                </p>
                {!row.correct ? (
                  <p className="text-small text-ink-body mt-1">
                    {t('testCorrectAnswer')}: {row.right || '-'}
                  </p>
                ) : null}
                {row.explanation ? (
                  <p className="text-small text-ink-muted mt-1">{row.explanation}</p>
                ) : null}
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {left === 0 ? (
        graded ? null : (
          <Alert tone="info">
            <p>{t('testNoAttemptsLeft')}</p>
          </Alert>
        )
      ) : (
        <section className={graded ? 'mt-10' : undefined}>
          <h2 className="font-heading text-xl">{t('testIntro')}</h2>
          {test.intro ? <p className="text-ink-body mt-3">{String(test.intro)}</p> : null}

          <dl className="mt-6 grid grid-cols-3 gap-3">
            <Stat label={t('testStatPassMark')} value={`${passMark}%`} />
            <Stat
              label={t('testStatTime')}
              value={
                test.timeLimitMinutes
                  ? t('testStatMinutes', { minutes: Number(test.timeLimitMinutes) })
                  : t('testStatNoLimit')
              }
            />
            <Stat label={t('testStatAttemptsLeft')} value={String(left)} />
          </dl>

          {test.oneAtATime ? (
            <Alert tone="info" className="mt-4">
              <p>{t('testNoBackNotice')}</p>
            </Alert>
          ) : null}

          <div className="mt-8">
            {level > 0 ? (
              <ProctorGate
                testId={testId}
                courseId={Number(course.id)}
                level={level === 2 ? 2 : 1}
                consent={settings?.proctoringConsent ?? null}
                retentionDays={settings?.retentionDays ?? null}
                sebHref={level === 2 ? `/api/akademija/ispit/${testId}/seb` : null}
              />
            ) : (
              <ExamStart testId={testId} courseId={Number(course.id)} resumed={false} />
            )}
          </div>
        </section>
      )}
    </Shell>
  );
}

/** One of the three facts above the start button: a big value, a small label. */
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border bg-surface-sunken rounded-[var(--radius-sm)] border px-4 py-3">
      <dt className="text-ink-muted text-xs">{label}</dt>
      <dd className="font-heading mt-1 text-lg tabular-nums">{value}</dd>
    </div>
  );
}

/**
 * The attempt that has been graded, as one card.
 *
 * The score, the date and the state used to be a heading, a very large
 * number and an alert spread down the page, which read as three unrelated
 * things. One card says all of it at a glance.
 */
function ResultCard({
  date,
  score,
  status,
  badge,
  sentence,
  attemptLabel,
  scoreLabel,
}: {
  date: string | null;
  score: number;
  status: 'passed' | 'failed' | 'review' | 'annulled';
  badge: string;
  sentence: string;
  attemptLabel: string;
  scoreLabel: string;
}) {
  const tones = {
    passed: 'border-success bg-success-soft text-ink',
    failed: 'border-warning bg-warning-soft text-ink',
    review: 'border-border-control bg-surface-sunken text-ink-body',
    annulled: 'border-border-control bg-surface-sunken text-ink-body',
  } as const;

  return (
    <section
      className="border-border bg-surface rounded-[var(--radius-lg)] border p-6"
      role="status"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-xl">{scoreLabel}</h2>
          {date ? <p className="text-ink-muted mt-1 text-xs">{`${attemptLabel} ${date}`}</p> : null}
        </div>
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[status]}`}
        >
          {badge}
        </span>
      </div>
      <p className="text-ink mt-4 text-3xl tabular-nums">{score}%</p>
      <p className="text-ink-body mt-2 text-sm">{sentence}</p>
    </section>
  );
}

async function Shell({
  title,
  backHref,
  backLabel,
  children,
}: {
  title: string;
  backHref: string;
  backLabel: string;
  children: React.ReactNode;
}) {
  return (
    <LessonShell backHref={backHref} backLabel={backLabel}>
      <div className="container-site py-10">
        <div className="mx-auto max-w-[45rem]">
          <h1 className="font-heading text-3xl">{title}</h1>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </LessonShell>
  );
}
