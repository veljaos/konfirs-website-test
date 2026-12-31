import type { BasePayload } from 'payload';
import type { Locale } from '@/lib/i18n/locales';
import { calendarDay } from '@/lib/time/day';
import type { Programme, ProgrammeLesson, Row } from './data';

/**
 * Which wording of a training one person is reading.
 *
 * Whoever has started keeps the training as it was on that day, so a lesson
 * rewritten in March does not move under somebody who is halfway through it.
 * Two things reach everybody all the same: a small correction, and a
 * correction because the law changed. The editor says which one a change is
 * when it is published.
 */
export interface Learner {
  contentAsOf?: string | null;
  optionalLessons?: unknown;
}

const after = (a: string | null | undefined, b: string): boolean =>
  Boolean(a) && Date.parse(String(a)) > Date.parse(b);

/** Whether a lesson was already there, or was added for everybody. */
export function inEdition(
  lesson: Pick<ProgrammeLesson, 'firstPublishedAt' | 'forEveryoneFrom'>,
  asOf: string | null | undefined,
): boolean {
  if (!asOf) return true;
  return !after(lesson.firstPublishedAt, asOf) || after(lesson.forEveryoneFrom, asOf);
}

/** The programme of one learner: their edition, and what they may skip. */
export function forLearner(plan: Programme, learner: Learner | null): Programme {
  if (!learner) return plan;
  const skip = new Set(
    (Array.isArray(learner.optionalLessons) ? learner.optionalLessons : []).map((one) =>
      String(one && typeof one === 'object' ? (one as { id?: unknown }).id : one),
    ),
  );
  const modules = plan.modules
    .map((module) => ({
      ...module,
      lessons: module.lessons
        .filter((lesson) => inEdition(lesson, learner.contentAsOf))
        .map((lesson) => ({ ...lesson, optional: skip.has(lesson.id) })),
    }))
    .filter((module) => module.id === null || module.lessons.length > 0);
  return { modules, lessons: modules.flatMap((module) => module.lessons) };
}

/** What has to be done: everything but what the diagnostic showed as known. */
export const requiredLessons = (plan: Programme): string[] =>
  plan.lessons.filter((lesson) => !lesson.optional).map((lesson) => lesson.id);

/** The lessons that are there and need not be done. */
export const optionalOf = (plan: Programme): Set<string> =>
  new Set(plan.lessons.filter((lesson) => lesson.optional).map((lesson) => lesson.id));

/**
 * The text of a lesson as this learner has it.
 *
 * The rows of the versions table are never thrown away for lessons, so the
 * wording of any day can be found. When it cannot, for a lesson older than
 * that rule, the present one is shown rather than nothing.
 */
export async function lessonAsOf(
  payload: BasePayload,
  lesson: Row,
  asOf: string | null | undefined,
  locale: Locale,
): Promise<Row> {
  if (!asOf || !after(String(lesson.updatedAt ?? ''), asOf)) return lesson;
  const forAll = typeof lesson.forEveryoneFrom === 'string' ? lesson.forEveryoneFrom : null;
  const fixed = after(forAll, asOf);
  const found = await payload.findVersions({
    collection: 'lessons',
    where: {
      and: [
        { parent: { equals: lesson.id } },
        { 'version._status': { equals: 'published' } },
        fixed
          ? // The first version that carries the correction: what was changed
            // for new learners afterwards is not part of it.
            { 'version.forEveryoneFrom': { equals: forAll } }
          : { updatedAt: { less_than_equal: asOf } },
      ],
    },
    sort: fixed ? 'updatedAt' : '-updatedAt',
    limit: 1,
    depth: 2,
    locale,
    overrideAccess: true,
  });
  const version = found.docs[0]?.version as Record<string, unknown> | undefined;
  return version ? ({ ...version, id: lesson.id, slug: lesson.slug } as Row) : lesson;
}

/**
 * The day a learner's edition is from: when they started, or the last
 * correction that reached them since.
 */
export function editionDay(plan: Programme, learner: Learner | null, now: string): string | null {
  const asOf = learner?.contentAsOf ?? now;
  const latest = plan.lessons.reduce(
    (day, lesson) => (after(lesson.forEveryoneFrom, day) ? String(lesson.forEveryoneFrom) : day),
    asOf,
  );
  return calendarDay(latest);
}
