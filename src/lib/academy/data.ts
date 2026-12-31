import { cache } from 'react';
import type { PayloadRequest, Where } from 'payload';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locales';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { previewing } from '@/lib/payload/queries';
import { calendarDay, today } from '@/lib/time/day';
import type { SiteKey } from '@/lib/site';
import { completion, progressPercent, type CompletionState } from './completion';
import { withAmounts } from './amounts';
import { forLearner, lessonAsOf, type Learner } from './edition';
import { objectivesOf } from './exam/attempt';
import { offeredOnly } from './samples';

/**
 * Every read Akademija does.
 *
 * It is a separate file from lib/payload/queries because these reads are
 * about one person: what they are enrolled in, how far they got, which lesson
 * they may open. The public reads here follow the same rule as the rest of
 * the site, published only, and the personal ones always take a user id
 * rather than reading a session, so a page can never forget to pass one.
 */

export type Row = Record<string, unknown> & { id: string | number };

export interface TrainingFilter {
  kind?: string | null;
  pricing?: string | null;
  /** Cohorts whose start date has not passed. */
  startingSoon?: boolean;
}

async function publishedWhere(): Promise<Where[]> {
  return (await previewing()) ? [] : [{ _status: { equals: 'published' } }];
}

/** Published and on offer: a sample is neither shown nor sold. */
async function offeredWhere(): Promise<Where[]> {
  return (await previewing()) ? [] : [{ _status: { equals: 'published' } }, ...offeredOnly()];
}

/** The catalogue: every published training on a host. */
export const listTrainings = cache(
  async (options: {
    site: SiteKey;
    locale: Locale;
    filter?: TrainingFilter;
    limit?: number;
  }): Promise<Row[]> => {
    const payload = await payloadClient();
    const conditions: Where[] = [{ site: { equals: options.site } }, ...(await offeredWhere())];

    const filter = options.filter ?? {};
    if (filter.kind) conditions.push({ kind: { equals: filter.kind } });
    if (filter.pricing) conditions.push({ pricing: { equals: filter.pricing } });
    if (filter.startingSoon) {
      conditions.push({ format: { equals: 'cohort' } });
      conditions.push({ startsOn: { greater_than_equal: `${today()}T00:00:00.000Z` } });
    }

    const found = await payload.find({
      collection: 'courses',
      where: { and: conditions },
      locale: options.locale,
      limit: options.limit ?? 60,
      sort: 'title',
      depth: 1,
      draft: await previewing(),
      overrideAccess: true,
    });
    return found.docs as unknown as Row[];
  },
);

/**
 * The day the first of them starts, while none has started yet.
 *
 * With one already running, or one that is read at any time, there is
 * nothing to wait for and nothing to announce.
 */
export function firstStart(rows: readonly Record<string, unknown>[], day: string): string | null {
  const days = rows.map((row) =>
    row.format === 'cohort' && typeof row.startsOn === 'string' ? calendarDay(row.startsOn) : null,
  );
  if (!days.length || days.some((one) => one === null || one <= day)) return null;
  return days.filter((one): one is string => one !== null).sort()[0] ?? null;
}

/** How many trainings are published on a host, which decides what the home page is. */
export const publishedTrainingCount = cache(async (site: SiteKey): Promise<number> => {
  const payload = await payloadClient();
  const found = await payload.count({
    collection: 'courses',
    where: {
      and: [{ site: { equals: site } }, { _status: { equals: 'published' } }, ...offeredOnly()],
    },
    overrideAccess: true,
  });
  return found.totalDocs;
});

/**
 * One training by slug, in a locale that may not have been written.
 *
 * The fallback is the same one the rest of the site uses: find it by the
 * Serbian slug, read it in the language asked for.
 */
export const trainingBySlug = cache(
  async (slug: string, locale: Locale, site: SiteKey): Promise<Row | null> => {
    const payload = await payloadClient();
    const draft = await previewing();
    const where: Where = {
      and: [{ site: { equals: site } }, { slug: { equals: slug } }, ...(await offeredWhere())],
    };

    const direct = await payload.find({
      collection: 'courses',
      where,
      locale,
      limit: 1,
      depth: 2,
      draft,
      overrideAccess: true,
    });
    if (direct.docs[0]) return direct.docs[0] as unknown as Row;
    if (locale === DEFAULT_LOCALE) return null;

    const byDefault = await payload.find({
      collection: 'courses',
      where,
      locale: DEFAULT_LOCALE,
      limit: 1,
      depth: 0,
      draft,
      overrideAccess: true,
    });
    const found = byDefault.docs[0] as { id: number | string } | undefined;
    if (!found) return null;

    const translated = await payload.findByID({
      collection: 'courses',
      id: found.id,
      locale,
      depth: 2,
      draft,
      overrideAccess: true,
    });
    return (translated as unknown as Row | undefined) ?? null;
  },
);

export interface ProgrammeLesson {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  durationMinutes: number | null;
  preview: boolean;
  moduleId: string | null;
  order: number;
  type: string | null;
  objectiveId: number | null;
  firstPublishedAt: string | null;
  forEveryoneFrom: string | null;
  /** The diagnostic showed that this is known already. */
  optional: boolean;
}

export interface ProgrammeModule {
  id: string | null;
  title: string | null;
  summary: string | null;
  lessons: ProgrammeLesson[];
}

export interface Programme {
  modules: ProgrammeModule[];
  /** Every lesson in reading order, which is what the player walks. */
  lessons: ProgrammeLesson[];
}

/**
 * A training's programme: its modules and the lessons in each, in order.
 *
 * Lessons with no module come first, under a module with no title, so a short
 * training needs no modules at all.
 */
export const programme = cache(
  async (courseId: string | number, locale: Locale): Promise<Programme> => {
    const payload = await payloadClient();
    const draft = await previewing();

    const [modules, lessons] = await Promise.all([
      payload.find({
        collection: 'courseModules',
        where: { course: { equals: courseId } },
        locale,
        // `_order` is what dragging a row in the admin writes; `order` is
        // the number rows carried before that and is the tie-break.
        sort: ['_order', 'order'],
        limit: 100,
        depth: 0,
        overrideAccess: true,
      }),
      payload.find({
        collection: 'lessons',
        where: {
          and: [{ course: { equals: courseId } }, ...(await publishedWhere())],
        },
        locale,
        // `_order` is what dragging a row in the admin writes; `order` is
        // the number rows carried before that and is the tie-break.
        sort: ['_order', 'order'],
        limit: 300,
        depth: 0,
        draft,
        overrideAccess: true,
      }),
    ]);

    const toLesson = (row: Record<string, unknown>): ProgrammeLesson => ({
      id: String(row.id),
      slug: String(row.slug ?? ''),
      title: String(row.title ?? ''),
      summary: typeof row.summary === 'string' && row.summary ? row.summary : null,
      durationMinutes: typeof row.durationMinutes === 'number' ? row.durationMinutes : null,
      preview: row.preview === true,
      moduleId:
        row.module === null || row.module === undefined ? null : String(relationId(row.module)),
      order: typeof row.order === 'number' ? row.order : 0,
      type: typeof row.type === 'string' ? row.type : null,
      objectiveId: relationId(row.objective),
      firstPublishedAt: typeof row.firstPublishedAt === 'string' ? row.firstPublishedAt : null,
      forEveryoneFrom: typeof row.forEveryoneFrom === 'string' ? row.forEveryoneFrom : null,
      optional: false,
    });

    const all = (lessons.docs as unknown as Record<string, unknown>[]).map(toLesson);
    const loose = all.filter((lesson) => lesson.moduleId === null);
    const grouped: ProgrammeModule[] = [];

    if (loose.length) grouped.push({ id: null, title: null, summary: null, lessons: loose });

    for (const row of modules.docs as unknown as Record<string, unknown>[]) {
      const id = String(row.id);
      grouped.push({
        id,
        title: String(row.title ?? ''),
        summary: typeof row.summary === 'string' && row.summary ? row.summary : null,
        lessons: all.filter((lesson) => lesson.moduleId === id),
      });
    }

    return { modules: grouped, lessons: grouped.flatMap((module) => module.lessons) };
  },
);

/**
 * The one lesson, by its slug within a training, in the wording this learner
 * started with.
 */
export async function lessonBySlug(
  courseId: string | number,
  slug: string,
  locale: Locale,
  learner: Learner | null = null,
): Promise<Row | null> {
  const lesson = await currentLesson(courseId, slug, locale);
  if (!lesson || !learner?.contentAsOf) return withAmounts(lesson, locale);
  return withAmounts(
    await lessonAsOf(await payloadClient(), lesson, learner.contentAsOf, locale),
    locale,
  );
}

async function currentLesson(
  courseId: string | number,
  slug: string,
  locale: Locale,
): Promise<Row | null> {
  const payload = await payloadClient();
  const draft = await previewing();
  const where: Where = {
    and: [
      { course: { equals: courseId } },
      { slug: { equals: slug } },
      ...(await publishedWhere()),
    ],
  };

  const direct = await payload.find({
    collection: 'lessons',
    where,
    locale,
    limit: 1,
    depth: 2,
    draft,
    overrideAccess: true,
  });
  if (direct.docs[0]) return direct.docs[0] as unknown as Row;
  if (locale === DEFAULT_LOCALE) return null;

  const byDefault = await payload.find({
    collection: 'lessons',
    where,
    locale: DEFAULT_LOCALE,
    limit: 1,
    depth: 0,
    draft,
    overrideAccess: true,
  });
  const found = byDefault.docs[0] as { id: number | string } | undefined;
  if (!found) return null;
  const translated = await payload.findByID({
    collection: 'lessons',
    id: found.id,
    locale,
    depth: 2,
    draft,
    overrideAccess: true,
  });
  return (translated as unknown as Row | undefined) ?? null;
}

/**
 * A person's enrolment in a training. One that was cancelled is no longer
 * an enrolment, except for whoever is about to bring it back.
 */
export async function enrolmentFor(
  userId: string | number,
  courseId: string | number,
  req?: PayloadRequest,
  options: { cancelledToo?: boolean } = {},
): Promise<Row | null> {
  const payload = req?.payload ?? (await payloadClient());
  const found = await payload.find({
    collection: 'enrolments',
    where: {
      and: [
        { user: { equals: userId } },
        { course: { equals: courseId } },
        ...(options.cancelledToo ? [] : [{ status: { not_equals: 'cancelled' } }]),
      ],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
    req,
  });
  return (found.docs[0] as unknown as Row | undefined) ?? null;
}

/** Everything one person is enrolled in, newest first. */
export async function enrolmentsOf(userId: string | number, locale: Locale): Promise<Row[]> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'enrolments',
    where: { and: [{ user: { equals: userId } }, { status: { not_equals: 'cancelled' } }] },
    sort: '-enrolledAt',
    limit: 100,
    depth: 2,
    locale,
    overrideAccess: true,
  });
  return found.docs as unknown as Row[];
}

/** Which lessons of an enrolment are done. */
export async function doneLessonIds(
  enrolmentId: string | number,
  req?: PayloadRequest,
): Promise<Set<string>> {
  const payload = req?.payload ?? (await payloadClient());
  const found = await payload.find({
    collection: 'lessonProgress',
    where: { and: [{ enrolment: { equals: enrolmentId } }, { status: { equals: 'completed' } }] },
    limit: 500,
    depth: 0,
    overrideAccess: true,
    req,
  });
  return new Set(
    (found.docs as unknown as Record<string, unknown>[]).map((row) =>
      String(relationId(row.lesson)),
    ),
  );
}

/** The progress rows of an enrolment, by lesson id, for the player. */
export async function progressByLesson(
  enrolmentId: string | number,
): Promise<Map<string, { status: string; videoSeconds: number; watchedRatio: number }>> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'lessonProgress',
    where: { enrolment: { equals: enrolmentId } },
    limit: 500,
    depth: 0,
    overrideAccess: true,
  });
  const map = new Map<string, { status: string; videoSeconds: number; watchedRatio: number }>();
  for (const row of found.docs as unknown as Record<string, unknown>[]) {
    map.set(String(relationId(row.lesson)), {
      status: String(row.status ?? 'started'),
      videoSeconds: Number(row.videoSeconds ?? 0),
      watchedRatio: Number(row.watchedRatio ?? 0),
    });
  }
  return map;
}

/**
 * Where to pick a training back up: the first lesson not finished.
 *
 * "Nastavite gde ste stali" is the one button a learner wants on the page
 * they open, and it has to be a lesson rather than the training's front
 * page: a reader who left off in lesson nine should not land on lesson one
 * and scroll. A lesson the diagnostic made optional is passed over. A
 * training with nothing started resumes at its first lesson,
 * which is where picking it up begins.
 */
export async function resumeLesson(options: {
  enrolment: Row;
  courseId: string | number;
  locale: Locale;
}): Promise<{ slug: string; title: string; position: number; total: number } | null> {
  const plan = forLearner(
    await programme(options.courseId, options.locale),
    options.enrolment as Learner,
  );
  if (plan.lessons.length === 0) return null;

  const done = await doneLessonIds(options.enrolment.id);
  const index = plan.lessons.findIndex((lesson) => !lesson.optional && !done.has(lesson.id));
  const at = index < 0 ? plan.lessons.length - 1 : index;
  const lesson = plan.lessons[at];
  if (!lesson) return null;

  return {
    slug: lesson.slug,
    title: lesson.title,
    position: at + 1,
    total: plan.lessons.length,
  };
}

/**
 * Everything the completion rule needs, counted once.
 *
 * The best score counts only an attempt that stands: a graded attempt, or one
 * a person accepted after review. An annulled attempt and one still waiting
 * to be looked at count for nothing, which is the honest reading of "nothing
 * is failed automatically": it is also not passed automatically.
 */
export async function completionState(options: {
  enrolmentId: string | number;
  courseId: string | number;
  userId: string | number;
  testId?: string | number | null;
  /** The lessons this learner has to do, by id. */
  lessons: readonly string[];
  /**
   * The request this is running inside, when it is a collection hook. Without
   * it the counts are read outside that hook's transaction, which means they
   * are the counts from before the change that called it: attendance ticked
   * in the admin would not finish a seminar.
   */
  req?: PayloadRequest;
}): Promise<CompletionState> {
  const req = options.req;
  const payload = req?.payload ?? (await payloadClient());

  const done = await doneLessonIds(options.enrolmentId, req);

  let bestScore: number | null = null;
  if (options.testId) {
    const attempts = await payload.find({
      collection: 'testAttempts',
      where: {
        and: [
          { user: { equals: options.userId } },
          { test: { equals: options.testId } },
          { use: { equals: 'exam' } },
          { status: { in: ['submitted', 'accepted'] } },
        ],
      },
      sort: '-score',
      limit: 100,
      depth: 0,
      overrideAccess: true,
      req,
    });
    // An objective that must be passed is not made up for by the others, so
    // an attempt that failed one does not stand, whatever it scored.
    const best = attempts.docs.find(
      (one) => !objectivesOf(one).some((goal) => goal.critical && !goal.passed),
    );
    if (best && typeof best.score === 'number') bestScore = best.score;
  }

  const sessions = await payload.find({
    collection: 'liveSessions',
    where: { course: { equals: options.courseId } },
    limit: 100,
    depth: 0,
    overrideAccess: true,
    req,
  });

  let attendedCount = 0;
  for (const session of sessions.docs as unknown as Record<string, unknown>[]) {
    const rows = Array.isArray(session.attendance) ? session.attendance : [];
    const present = (rows as Record<string, unknown>[]).some(
      (row) => String(relationId(row.user)) === String(options.userId) && row.present !== false,
    );
    if (present) attendedCount += 1;
  }

  return {
    lessonsTotal: options.lessons.length,
    lessonsDone: options.lessons.filter((id) => done.has(id)).length,
    bestScore,
    sessionsTotal: sessions.totalDocs,
    sessionsAttended: attendedCount,
  };
}

/** The verdict and the per cent, for a page that wants both. */
export function verdictOf(
  course: Record<string, unknown>,
  state: CompletionState,
): { finished: boolean; missing: string[]; percent: number } {
  const rule = (course.completion ?? {}) as Record<string, unknown>;
  const verdict = completion(
    {
      rule: (rule.rule as never) ?? 'lessons',
      minScore: typeof rule.minScore === 'number' ? rule.minScore : null,
      needsLessons: rule.needsLessons as boolean | null,
      needsTest: rule.needsTest as boolean | null,
      needsAttendance: rule.needsAttendance as boolean | null,
    },
    state,
  );
  return { finished: verdict.finished, missing: verdict.missing, percent: progressPercent(state) };
}

/** Seats of one order, for the seat manager. */
export async function seatsOfOrder(orderId: string | number): Promise<Row[]> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'courseSeats',
    where: { order: { equals: orderId } },
    sort: 'createdAt',
    limit: 500,
    depth: 1,
    overrideAccess: true,
  });
  return found.docs as unknown as Row[];
}

/**
 * One row per place. Trainings bought together have a seat row in each of
 * them, and the buyer thinks of those as one place.
 */
export function onePerPlace(rows: Row[]): Row[] {
  const first = relationId(rows[0]?.course);
  return rows.filter((row) => relationId(row.course) === first);
}

/** What was bought, in the words of the day it was bought. */
export function boughtTitle(order: Record<string, unknown>): string {
  const line = (order.line ?? {}) as { title?: string };
  const course = (order.course ?? {}) as { title?: string };
  return String(line.title || course.title || '');
}

/** The orders of trainings a person placed, for "Moje obuke". */
export async function courseOrdersOf(userId: string | number, locale: Locale): Promise<Row[]> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'orders',
    where: { and: [{ user: { equals: userId } }, { kind: { in: ['course', 'bundle'] } }] },
    sort: '-createdAt',
    limit: 100,
    depth: 1,
    locale,
    overrideAccess: true,
  });
  return found.docs as unknown as Row[];
}

/** The documents one person earned. */
export async function certificatesOf(userId: string | number): Promise<Row[]> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'certificates',
    where: { and: [{ user: { equals: userId } }, { status: { in: ['issued', 'revoked'] } }] },
    sort: '-issuedAt',
    limit: 100,
    depth: 1,
    overrideAccess: true,
  });
  return found.docs as unknown as Row[];
}

/**
 * Every document of a reader, including the ones still waiting to be signed.
 *
 * `certificatesOf` is the list a reader sees and can download, so it holds
 * only what has been released. This one answers two other questions: whether
 * a training is finished (its document exists, whatever the enrolment says)
 * and whether a Potvrda has already been asked for.
 */
export async function documentsOf(userId: string | number): Promise<Row[]> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'certificates',
    where: { user: { equals: userId } },
    sort: '-createdAt',
    limit: 200,
    depth: 0,
    overrideAccess: true,
  });
  return found.docs as unknown as Row[];
}

/** The live sessions of a training, soonest first. */
export const liveSessionsOf = cache(async (courseId: string | number): Promise<Row[]> => {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'liveSessions',
    where: { course: { equals: courseId } },
    sort: 'startsAt',
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });
  return found.docs as unknown as Row[];
});

/**
 * The Sertifikat of one training, for the person who earned it.
 *
 * Used by the screen somebody lands on the moment they pass the final exam:
 * whether the document exists yet, and whether it has been signed and
 * released. A row with no number is a row the renderer has not reached, and
 * reads here as nothing at all.
 */
export async function certificateFor(options: {
  userId: string | number;
  courseId: string | number;
}): Promise<{ number: string; status: string; issuedOn: string | null } | null> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'certificates',
    where: {
      and: [
        { user: { equals: options.userId } },
        { course: { equals: options.courseId } },
        { kind: { equals: 'sertifikat' } },
      ],
    },
    sort: '-createdAt',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const row = found.docs[0] as unknown as Record<string, unknown> | undefined;
  const number = typeof row?.number === 'string' ? row.number : '';
  if (!number) return null;
  return {
    number,
    status: String(row?.status ?? ''),
    issuedOn: typeof row?.issuedOn === 'string' ? row.issuedOn : null,
  };
}
