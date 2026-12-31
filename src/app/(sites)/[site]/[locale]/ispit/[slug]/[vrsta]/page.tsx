import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { CheckStart } from '@/components/academy/check-start';
import { ExamRunner } from '@/components/academy/exam-runner';
import { LessonShell } from '@/components/academy/lesson-shell';
import { ObjectiveResults } from '@/components/academy/objective-results';
import { ProctorGate } from '@/components/academy/proctor-gate';
import { ReviewedAnswers } from '@/components/academy/reviewed-answers';
import { currentViewer } from '@/lib/auth/viewer';
import { enrolmentFor, programme, trainingBySlug } from '@/lib/academy/data';
import { forLearner, type Learner } from '@/lib/academy/edition';
import {
  answersOf,
  attemptsWithin,
  objectivesOf,
  reviewAttempt,
  shownQuestions,
  testOf,
  examFor,
} from '@/lib/academy/exam/attempt';
import { modulesWithCheck } from '@/lib/academy/flow';
import { academySettings } from '@/lib/academy/settings';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { payloadClient } from '@/lib/payload/client';
import { relationId, relationIds } from '@/lib/payload/ids';
import { forReader } from '@/lib/request-context';
import { requireRoute } from '@/lib/routes';
import { isSiteKey } from '@/lib/site';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('academy');
  return { title: t('checkTitle'), robots: { index: false, follow: false } };
}

/** `pocetak`, `proba` or `modul-12`. */
function kindOf(
  value: string,
): { use: 'diagnostic' } | { use: 'trial' } | { use: 'module'; module: number } | null {
  if (value === 'pocetak') return { use: 'diagnostic' };
  if (value === 'proba') return { use: 'trial' };
  const number = /^modul-(\d+)$/.exec(value)?.[1];
  return number ? { use: 'module', module: Number(number) } : null;
}

/**
 * The checks nobody is graded on: before the training, after a part of it,
 * and the rehearsal for a watched exam.
 *
 * All three use the exam's own engine and the exam's own screen, so that
 * there is one way to answer a question here and somebody meets it before it
 * counts.
 */
export default async function CheckPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string; vrsta: string }>;
}) {
  const { site, locale, slug, vrsta } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'ispit');
  const kind = kindOf(vrsta);
  if (!kind) notFound();

  const course = await forReader(await trainingBySlug(slug, locale, site), locale);
  if (!course) notFound();
  const trainingHref = localePath(`/kursevi/${slug}`, locale);
  const viewer = await currentViewer();
  if (!viewer) {
    redirect(
      `${localePath('/nalog/prijava', locale)}?dalje=${encodeURIComponent(`/ispit/${slug}/${vrsta}`)}`,
    );
  }
  const enrolment = await enrolmentFor(viewer.id, course.id);
  if (!enrolment) redirect(trainingHref);

  const t = await getTranslations('academy');
  const courseId = Number(course.id);
  const plan = await forReader(
    forLearner(await programme(course.id, locale), enrolment as Learner),
    locale,
  );
  const part =
    kind.use === 'module' ? plan.modules.find((one) => one.id === String(kind.module)) : null;
  if (kind.use === 'module' && !part) notFound();

  const title =
    kind.use === 'diagnostic'
      ? t('diagnosticTitle')
      : kind.use === 'trial'
        ? t('trialTitle')
        : t('moduleTitle', { title: part?.title ?? '' });
  const shell = (children: React.ReactNode) => (
    <LessonShell backHref={trainingHref} backLabel={String(course.title ?? '')}>
      <div className="container-site py-10">
        <div className="mx-auto max-w-[45rem]">
          <h1 className="font-heading text-3xl">{title}</h1>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </LessonShell>
  );

  const attempts = await attemptsWithin({
    enrolmentId: enrolment.id,
    use: kind.use,
    moduleId: kind.use === 'module' ? kind.module : null,
  });
  const running = attempts.find((one) => one.status === 'started');
  const last = attempts.find((one) => one.status !== 'started');

  // The rehearsal goes through the same steps as the exam it is for. When
  // the exam is not watched, for anybody or for this learner, there is nothing to rehearse.
  if (kind.use === 'trial' && !last) {
    const testId = relationId(course.finalTest);
    const test = testId ? await testOf({ testId, locale }) : null;
    const level = Number(test ? (examFor(test, enrolment).proctoring ?? 0) : 0);
    if (!testId || level < 1) redirect(localePath(`/ispit/${slug}`, locale));
    const settings = await academySettings(locale);
    return shell(
      <>
        <p className="text-ink-body text-lg">{t('trialLead')}</p>
        <div className="mt-8">
          <ProctorGate
            testId={testId}
            courseId={courseId}
            level={1}
            consent={settings.proctoringConsent}
            retentionDays={settings.retentionDays}
            sebHref={null}
            trial
          />
        </div>
      </>,
    );
  }

  if (running) {
    return shell(
      <ExamRunner
        attemptId={Number(running.id)}
        questions={await forReader(shownQuestions(running), locale)}
        oneAtATime={false}
        secondsLeft={null}
        saved={answersOf(running)}
        resultHref={localePath(`/ispit/${slug}/${vrsta}`, locale)}
      />,
    );
  }

  if (last) {
    const results = await forReader(objectivesOf(last), locale);
    const optional = new Set(relationIds(enrolment.optionalLessons).map(String));
    const spared = plan.lessons.filter((lesson) => optional.has(lesson.id));
    const at = kind.use === 'module' ? plan.modules.findIndex((one) => one.id === part?.id) : -1;
    const next =
      kind.use === 'module'
        ? plan.modules.slice(at + 1).flatMap((one) => one.lessons)[0]
        : plan.lessons.find((lesson) => !lesson.optional);
    const examHref = course.finalTest ? localePath(`/ispit/${slug}`, locale) : null;
    return shell(
      <>
        {kind.use === 'diagnostic' ? (
          <Alert tone="info" role="status">
            <p>{t('diagnosticResult')}</p>
            {spared.length ? (
              <p className="mt-2">
                {t('diagnosticOptional', { lessons: spared.map((one) => one.title).join(', ') })}
              </p>
            ) : (
              <p className="mt-2">{t('diagnosticAll')}</p>
            )}
          </Alert>
        ) : kind.use === 'trial' ? (
          <Alert tone="success" role="status">
            <p>{t('trialDone')}</p>
          </Alert>
        ) : (
          <p className="text-ink-body text-lg" role="status">
            {t('moduleResult', {
              right: results.filter((one) => one.passed).length,
              total: results.length,
            })}
          </p>
        )}
        {kind.use === 'trial' ? null : (
          <ObjectiveResults results={results} plan={plan} slug={slug} locale={locale} />
        )}
        {kind.use === 'module' ? (
          <ReviewedAnswers
            rows={await forReader(reviewAttempt({ attempt: last, showAnswers: true }), locale)}
          />
        ) : null}
        <div className="mt-10 flex flex-wrap items-start gap-3">
          {kind.use === 'trial' && examHref ? (
            <Button asChild size="hero">
              <Link href={examHref}>{t('goToExam')}</Link>
            </Button>
          ) : next ? (
            <Button asChild size="hero">
              <Link href={localePath(`/kursevi/${slug}/${next.slug}`, locale)}>
                {t('continueTraining')}
              </Link>
            </Button>
          ) : examHref ? (
            <Button asChild size="hero">
              <Link href={examHref}>{t('goToExam')}</Link>
            </Button>
          ) : null}
          {kind.use === 'module' ? (
            <CheckStart courseId={courseId} use="module" moduleId={kind.module} again />
          ) : null}
        </div>
      </>,
    );
  }

  if (kind.use === 'module') {
    const asked = await modulesWithCheck(await payloadClient(), course, plan);
    if (!asked.has(String(kind.module))) redirect(trainingHref);
  }
  const first = plan.lessons[0];
  return shell(
    <>
      <p className="text-ink-body text-lg">
        {kind.use === 'diagnostic' ? t('diagnosticLead') : t('moduleLead')}
      </p>
      <div className="mt-8 flex flex-wrap items-start gap-3">
        <CheckStart
          courseId={courseId}
          use={kind.use === 'module' ? 'module' : 'diagnostic'}
          moduleId={kind.use === 'module' ? kind.module : null}
        />
        {kind.use === 'diagnostic' && first ? (
          <Button asChild size="hero" variant="secondary">
            <Link href={localePath(`/kursevi/${slug}/${first.slug}`, locale)}>
              {t('diagnosticSkip')}
            </Link>
          </Button>
        ) : null}
      </div>
    </>,
  );
}
