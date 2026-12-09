import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { PageHeading } from '@/components/content/page-heading';
import { ExamRunner } from '@/components/academy/exam-runner';
import { ExamStart } from '@/components/academy/exam-start';
import { ProctorGate } from '@/components/academy/proctor-gate';
import { currentViewer } from '@/lib/auth/viewer';
import { enrolmentFor, trainingBySlug } from '@/lib/academy/data';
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
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { relationId } from '@/lib/payload/ids';
import { requireRoute } from '@/lib/routes';
import { isSiteKey } from '@/lib/site';
import { currentInstant } from '@/lib/time/day';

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
  const viewer = await currentViewer();
  const title = String(test.title ?? t('testTitle'));

  if (!viewer) {
    return (
      <Shell title={title} trainingHref={trainingHref} back={t('backToTraining')}>
        <Button asChild size="hero">
          <Link href={localePath(`/prijava?next=/ispit/${slug}`, locale)}>{t('signInFirst')}</Link>
        </Button>
      </Shell>
    );
  }

  const enrolment = await enrolmentFor(viewer.id, course.id);
  if (!enrolment) {
    return (
      <Shell title={title} trainingHref={trainingHref} back={t('backToTraining')}>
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

  const settings = await academySettings(locale);

  // A watched attempt that is running does not simply reappear: reloading the
  // page drops the camera and the screen share, and handing the questions
  // back without them would turn a watched test into an unwatched one. The
  // gate asks for both again and resumes the same attempt, and the reload is
  // recorded as something a person reads afterwards.
  if (running && level > 0) {
    return (
      <Shell title={title} trainingHref={trainingHref} back={t('backToTraining')}>
        <section className="measure-wide">
          <ProctorGate
            testId={testId}
            courseId={Number(course.id)}
            level={level === 2 ? 2 : 1}
            consent={settings?.proctoringConsent ?? null}
            retentionDays={settings?.retentionDays ?? null}
            sebHref={level === 2 ? `/api/akademija/ispit/${testId}/seb` : null}
            resuming
          />
        </section>
      </Shell>
    );
  }

  if (running) {
    return (
      <Shell title={title} trainingHref={trainingHref} back={t('backToTraining')}>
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

  return (
    <Shell title={title} trainingHref={trainingHref} back={t('backToTraining')}>
      {graded ? (
        <section className="measure-wide mb-10">
          <h2 className="text-2xl">{t('testResult')}</h2>
          <p className="text-ink mt-2 text-4xl tabular-nums">
            {t('testScore', { percent: Number(graded.score ?? 0) })}
          </p>
          <Alert tone={graded.passed ? 'success' : 'info'} className="mt-4" role="status">
            <p>
              {graded.status === 'review'
                ? t('testUnderReview')
                : graded.status === 'annulled'
                  ? t('testAnnulled')
                  : graded.passed
                    ? t('testPassed')
                    : t('testFailed')}
            </p>
          </Alert>

          {test.showAnswers && graded.status !== 'review' ? (
            <div className="mt-8">
              <h3 className="text-xl">{t('testShowAnswers')}</h3>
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
            </div>
          ) : null}
        </section>
      ) : null}

      {spent >= allowed ? (
        <Alert tone="info">
          <p>{t('testNoAttemptsLeft')}</p>
        </Alert>
      ) : (
        <section className="measure-wide">
          <h2 className="text-2xl">{t('testIntro')}</h2>
          {test.intro ? <p className="text-ink-body mt-3">{String(test.intro)}</p> : null}
          <ul className="text-small text-ink-body mt-4 flex flex-col gap-1">
            <li>{t('testPassMark', { percent: Number(test.passMark ?? 70) })}</li>
            <li>
              {test.timeLimitMinutes
                ? t('testTimeLimit', { minutes: Number(test.timeLimitMinutes) })
                : t('testNoTimeLimit')}
            </li>
            <li>{t('testAttemptsLeft', { count: allowed - spent })}</li>
            {test.oneAtATime ? <li>{t('testNoBack')}</li> : null}
          </ul>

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

function Shell({
  title,
  trainingHref,
  back,
  children,
}: {
  title: string;
  trainingHref: string;
  back: string;
  children: React.ReactNode;
}) {
  return (
    <div className="section">
      <div className="container-site">
        <p className="text-small text-ink-muted">
          <Link href={trainingHref} className="underline-offset-4 hover:underline">
            {back}
          </Link>
        </p>
        <PageHeading className="mt-2">{title}</PageHeading>
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
