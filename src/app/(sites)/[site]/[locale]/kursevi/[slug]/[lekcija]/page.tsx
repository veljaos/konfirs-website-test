import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { PageHeading } from '@/components/content/page-heading';
import { LessonBody } from '@/components/academy/lesson-body';
import { LessonBar } from '@/components/academy/lesson-bar';
import { LessonShell } from '@/components/academy/lesson-shell';
import { OutlineSheet } from '@/components/academy/outline-sheet';
import { PlayerSidebar } from '@/components/academy/player-sidebar';
import { AskForm } from '@/components/academy/ask-form';
import { currentViewer } from '@/lib/auth/viewer';
import {
  doneLessonIds,
  enrolmentFor,
  lessonBySlug,
  progressByLesson,
  programme,
  trainingBySlug,
} from '@/lib/academy/data';
import { unlocked } from '@/lib/academy/completion';
import { isLocale } from '@/lib/i18n/locales';
import { localePath } from '@/lib/i18n/paths';
import { applyScript } from '@/lib/i18n/script';
import { payloadClient } from '@/lib/payload/client';
import { forReader, requestContext } from '@/lib/request-context';
import { requireRoute } from '@/lib/routes';
import { pageMetadata } from '@/lib/seo/metadata';
import { isSiteKey } from '@/lib/site';
import { currentInstant } from '@/lib/time/day';

export const dynamic = 'force-dynamic';

/**
 * One lesson, with the programme beside it.
 *
 * What a reader gets depends on three things, and they are checked in this
 * order: whether the lesson is a preview (anybody), whether they are enrolled
 * (everything), and whether the training unlocks lessons one at a time (the
 * lesson before this one has to be done). Nothing about a video is loaded for
 * a lesson that has none.
 */
export default async function LessonPage({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string; lekcija: string }>;
}) {
  const { site, locale, slug, lekcija } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) notFound();
  requireRoute(site, 'kursevi');

  const course = await forReader(await trainingBySlug(slug, locale, site), locale);
  if (!course) notFound();

  const found = await lessonBySlug(course.id, lekcija, locale);
  if (!found) notFound();

  const { script } = await requestContext();
  const lesson = applyScript(found, locale, script) as Record<string, unknown>;
  const t = await getTranslations('academy');
  const common = await getTranslations('common');
  const viewer = await currentViewer();
  const staff = viewer?.roles.some((role) => role === 'admin' || role === 'editor') ?? false;

  const enrolment = viewer ? await enrolmentFor(viewer.id, course.id) : null;
  const plan = applyScript(await programme(course.id, locale), locale, script);
  const doneIds = enrolment ? await doneLessonIds(enrolment.id) : new Set<string>();
  const progress = enrolment ? await progressByLesson(enrolment.id) : new Map();

  const preview = lesson.preview === true;
  const enrolled = Boolean(enrolment);
  if (!preview && !enrolled && !staff) {
    // Not readable. The training page says what to do about it, so that is
    // where a reader is sent rather than to a wall.
    return <Locked slug={slug} locale={locale} title={String(lesson.title ?? '')} />;
  }

  const ids = plan.lessons.map((row) => row.id);
  const index = ids.indexOf(String(found.id));
  const sequential = course.lessonOrder === 'sequential';
  if (!preview && !staff && !unlocked({ sequential, index, doneIds, lessonIds: ids })) {
    return <Locked slug={slug} locale={locale} title={String(lesson.title ?? '')} sequential />;
  }

  const blocks = Array.isArray(lesson.body) ? (lesson.body as Record<string, unknown>[]) : [];
  const hasCountingVideo = blocks.some(
    (block) => block.blockType === 'lessonVideo' && block.countsForCompletion !== false,
  );
  const mine = progress.get(String(found.id));
  const done = doneIds.has(String(found.id));

  const previous = index > 0 ? plan.lessons[index - 1] : undefined;
  const next = index >= 0 && index < plan.lessons.length - 1 ? plan.lessons[index + 1] : undefined;
  const percent = Number(enrolment?.progress ?? 0);

  const answers = await publishedAnswers(found.id);

  const outline = (
    <PlayerSidebar
      programme={plan}
      courseSlug={slug}
      currentLessonId={String(found.id)}
      locale={locale}
      sequential={sequential}
      doneIds={doneIds}
      percent={percent}
      labels={{
        progress: t('progress'),
        done: t('markedDone'),
        locked: t('lockedLesson'),
        programme: t('programme'),
      }}
    />
  );

  return (
    <LessonShell
      backHref={localePath(`/kursevi/${slug}`, locale)}
      backLabel={String(course.title ?? '')}
    >
      {/* Room at the foot for the bar, which is fixed: without it the last
          paragraph of every lesson sits under the buttons. */}
      <div className="section pb-28">
        <div className="container-site">
          {/* On a phone the outline is one line that opens a sheet. It used
              to take about 55 % of the first screen, above the title of the
              lesson somebody had just tapped. */}
          <OutlineSheet
            label={t('outlineSummary', {
              current: index + 1,
              total: plan.lessons.length,
              percent,
            })}
            closeLabel={common('close')}
          >
            {outline}
          </OutlineSheet>

          <div className="mt-6 grid gap-10 lg:mt-0 lg:grid-cols-[18rem_minmax(0,1fr)]">
            <aside className="hidden lg:sticky lg:top-20 lg:block lg:self-start">{outline}</aside>

            <article className="min-w-0 lg:max-w-[46rem]">
              <p className="text-small text-ink-muted">
                {t('lessonOf', { current: index + 1, total: plan.lessons.length })}
              </p>
              <PageHeading className="mt-2">{String(lesson.title ?? '')}</PageHeading>
              {lesson.summary ? (
                <p className="text-ink-body mt-3 text-lg">{String(lesson.summary)}</p>
              ) : null}

              <div className="mt-8">
                <LessonBody
                  blocks={blocks}
                  lessonId={String(found.id)}
                  locale={locale}
                  enrolled={enrolled || staff}
                  videoStartAt={Number(mine?.videoSeconds ?? 0)}
                  now={currentInstant()}
                />
              </div>

              {enrolled ? (
                hasCountingVideo && !done ? (
                  <p className="text-small text-ink-body border-border mt-10 border-t pt-6">
                    {t('videoRule')}
                  </p>
                ) : null
              ) : (
                <div className="mt-10">
                  <Button asChild size="hero">
                    <Link href={localePath(`/kursevi/${slug}`, locale)}>{t('enrol')}</Link>
                  </Button>
                </div>
              )}

              {/*
               * The questions are not part of the lesson, so they are not part
               * of the column it is read in: they sit in panels that open, out
               * of the way of somebody who is reading.
               */}
              {answers.length ? (
                <details className="border-border bg-surface-sunken mt-12 rounded-[var(--radius-lg)] border">
                  <summary className="font-heading text-ink min-h-12 cursor-pointer px-5 py-3 font-medium">
                    {t('answersPanel')} ({answers.length})
                  </summary>
                  <dl className="flex flex-col gap-6 px-5 pt-2 pb-5">
                    {answers.map((row) => (
                      <div key={String(row.id)}>
                        <dt className="font-medium">{String(row.question ?? '')}</dt>
                        <dd className="text-ink-body mt-1 whitespace-pre-line">
                          {String(row.answer ?? '')}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </details>
              ) : null}

              {enrolled ? (
                <details className="border-border bg-surface-sunken mt-4 rounded-[var(--radius-lg)] border">
                  <summary className="font-heading text-ink min-h-12 cursor-pointer px-5 py-3 font-medium">
                    {t('askPanel')}
                  </summary>
                  <div className="px-5 pt-2 pb-5">
                    <AskForm lessonId={String(found.id)} />
                  </div>
                </details>
              ) : null}
            </article>
          </div>
        </div>
      </div>

      {enrolled ? (
        <LessonBar
          previousHref={previous ? localePath(`/kursevi/${slug}/${previous.slug}`, locale) : null}
          nextHref={next ? localePath(`/kursevi/${slug}/${next.slug}`, locale) : null}
          position={index + 1}
          total={plan.lessons.length}
          percent={percent}
          canMark={!hasCountingVideo}
          done={done}
          lessonId={String(found.id)}
          labels={{
            previous: t('previousLesson'),
            next: t('nextLesson'),
            nextShort: t('nextLessonShort'),
            of: t('lessonOfShort'),
            markDone: t('markDone'),
            markFailed: t('markFailed'),
            marked: t('markedDone'),
            shortcuts: t('shortcuts'),
          }}
        />
      ) : null}
    </LessonShell>
  );
}

async function publishedAnswers(lessonId: string | number): Promise<Record<string, unknown>[]> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'lessonQuestions',
    where: {
      and: [
        { lesson: { equals: lessonId } },
        { published: { equals: true } },
        { answer: { exists: true } },
      ],
    },
    sort: 'answeredAt',
    limit: 50,
    depth: 0,
    overrideAccess: true,
  });
  return found.docs as unknown as Record<string, unknown>[];
}

async function Locked({
  slug,
  locale,
  title,
  sequential = false,
}: {
  slug: string;
  locale: string;
  title: string;
  sequential?: boolean;
}) {
  const t = await getTranslations('academy');
  return (
    <div className="section">
      <div className="container-site">
        <div className="measure">
          <PageHeading>{title}</PageHeading>
          <Alert tone="info" className="mt-6">
            <p>{sequential ? t('lockedLesson') : t('enrolledOnly')}</p>
          </Alert>
          <Button asChild size="hero" className="mt-6">
            <Link href={localePath(`/kursevi/${slug}`, locale as never)}>
              {t('backToTraining')}
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string; locale: string; slug: string; lekcija: string }>;
}): Promise<Metadata> {
  const { site, locale, slug, lekcija } = await params;
  if (!isSiteKey(site) || !isLocale(locale)) return {};
  const course = await trainingBySlug(slug, locale, site);
  if (!course) return {};
  const lesson = await lessonBySlug(course.id, lekcija, locale);
  if (!lesson) return {};

  // A lesson is behind an enrolment, so it is not indexed; a preview lesson
  // is, because it is the one page that shows what a lesson is like.
  const preview = lesson.preview === true;
  return pageMetadata({
    site,
    locale,
    path: `/kursevi/${slug}/${lekcija}`,
    title: `${String(lesson.title ?? '')}, ${String(course.title ?? '')}`,
    description: typeof lesson.summary === 'string' ? lesson.summary : null,
    seo: { noindex: !preview },
  });
}
