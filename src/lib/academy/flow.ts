import type { BasePayload } from 'payload';
import { payloadClient } from '@/lib/payload/client';
import { refId } from '@/lib/payload/ids';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/locales';
import type { SiteKey } from '@/lib/site';
import { recount } from './enrol';
import { programme, type Programme } from './data';
import { forLearner, type Learner } from './edition';
import { drawAttempt, seedFrom, type PoolQuestion } from './exam/draw';
import type { ObjectiveResult } from './exam/grade';
import { attemptsWithin, openAttempt, type AttemptRow } from './exam/attempt';
import { fromBank } from './exam/pool';
import { DEFAULT_PASS_MARK } from './model';

/**
 * The checks around the exam: before the training, after each part of it,
 * and the practice run before a watched exam.
 *
 * None of them is graded in the sense a learner cares about: nothing is
 * failed, nothing is counted, and each may be taken again.
 */

/** The most questions a diagnostic asks. */
export const DIAGNOSTIC_QUESTIONS = 10;
/** Questions in a practice run: enough to see how it works. */
export const TRIAL_QUESTIONS = 3;
export const DEFAULT_MODULE_QUESTIONS = 6;

type Enrolment = Record<string, unknown> & { id: string | number };

/** The objectives of each part of a training, in reading order. */
export function objectivesByModule(plan: Programme): { id: string | null; objectives: number[] }[] {
  return plan.modules.map((module) => ({
    id: module.id,
    objectives: [
      ...new Set(module.lessons.flatMap((one) => (one.objectiveId ? [one.objectiveId] : []))),
    ],
  }));
}

/**
 * The questions after a part: from its own objectives, and at least a third
 * from the parts before it, so nothing is asked once and forgotten.
 */
export function mixWithEarlier(options: {
  own: readonly PoolQuestion[];
  earlier: readonly PoolQuestion[];
  count: number;
  seed: number;
}): PoolQuestion[] {
  const count = Math.max(1, options.count);
  const back = Math.min(options.earlier.length, Math.ceil(count / 3));
  const own = Math.min(options.own.length, count - back);
  // What the part itself is short of comes from the earlier ones too.
  const older = Math.min(options.earlier.length, count - own);
  const take = (pool: readonly PoolQuestion[], many: number, salt: number) =>
    many > 0
      ? drawAttempt({ pool, count: many, seed: options.seed + salt }).map(
          ({ shown: _shown, ...question }) => question,
        )
      : [];
  return [...take(options.own, own, 0), ...take(options.earlier, older, 1)];
}

/** The parts of a training after which there is something to ask. */
export async function modulesWithCheck(
  payload: BasePayload,
  course: Record<string, unknown>,
  plan: Programme,
): Promise<Set<string>> {
  if (Number(course.moduleCheckCount ?? DEFAULT_MODULE_QUESTIONS) <= 0) return new Set();
  const parts = objectivesByModule(plan).filter((one) => one.id !== null);
  const pool = await fromBank(payload, {
    use: 'practice',
    course: refId(course),
    locale: DEFAULT_LOCALE,
  });
  const asked = new Set(pool.map((one) => one.objective?.id));
  return new Set(
    parts.flatMap((one) =>
      one.objectives.some((goal) => asked.has(goal)) ? [String(one.id)] : [],
    ),
  );
}

export type CheckKind =
  { use: 'diagnostic' } | { use: 'trial' } | { use: 'module'; module: number };

/** Start one of the checks, or go on with the one that was left. */
export async function startCheck(options: {
  kind: CheckKind;
  course: Record<string, unknown>;
  enrolment: Enrolment;
  userId: number;
  locale: Locale;
  now: number;
  site: SiteKey;
}): Promise<AttemptRow | null> {
  const payload = await payloadClient();
  const { kind, course, enrolment } = options;
  const courseId = refId(course);
  const moduleId = kind.use === 'module' ? kind.module : null;

  const before = await attemptsWithin({ enrolmentId: enrolment.id, use: kind.use, moduleId });
  const running = before.find((one) => one.status === 'started');
  if (running) return running;
  // The diagnostic is about what somebody knew before; it is taken once.
  if (kind.use === 'diagnostic' && before.length) return null;

  const seed = seedFrom(
    `${kind.use}:${String(moduleId ?? courseId)}:${String(options.userId)}:${String(before.length)}`,
  );
  let pool: PoolQuestion[];
  let count: number;
  if (kind.use === 'module') {
    const plan = forLearner(await programme(courseId, DEFAULT_LOCALE), enrolment as Learner);
    const parts = objectivesByModule(plan);
    const at = parts.findIndex((one) => one.id === String(kind.module));
    if (at < 0) return null;
    const own = parts[at]?.objectives ?? [];
    const earlier = [...new Set(parts.slice(0, at).flatMap((one) => one.objectives))].filter(
      (one) => !own.includes(one),
    );
    count = Number(course.moduleCheckCount ?? DEFAULT_MODULE_QUESTIONS);
    if (count <= 0) return null;
    const read = (objectives: number[]) =>
      fromBank(payload, {
        use: 'practice',
        course: courseId,
        locale: options.locale,
        objectives,
      });
    pool = mixWithEarlier({ own: await read(own), earlier: await read(earlier), count, seed });
  } else {
    count = kind.use === 'trial' ? TRIAL_QUESTIONS : DIAGNOSTIC_QUESTIONS;
    pool = await fromBank(payload, {
      use: kind.use === 'trial' ? 'practice' : 'diagnostic',
      course: courseId,
      locale: options.locale,
    });
  }
  if (!pool.length) return null;

  return openAttempt({
    use: kind.use,
    userId: options.userId,
    courseId,
    enrolmentId: Number(enrolment.id),
    moduleId,
    pool,
    count,
    seed,
    passMark: DEFAULT_PASS_MARK,
    now: options.now,
    site: options.site,
  });
}

/** The objectives a diagnostic showed as known: every question of it right. */
export const knownObjectives = (results: readonly ObjectiveResult[]): number[] =>
  results.filter((one) => one.points > 0 && one.earned === one.points).map((one) => one.id);

/**
 * What the diagnostic changes: the lessons for what somebody already knows
 * become optional. They stay in the programme and may be opened as before.
 */
export async function applyDiagnostic(
  enrolmentId: number,
  results: readonly ObjectiveResult[],
): Promise<void> {
  const known = new Set(knownObjectives(results));
  if (!known.size) return;
  const payload = await payloadClient();
  const enrolment = await payload.findByID({
    collection: 'enrolments',
    id: enrolmentId,
    depth: 0,
    overrideAccess: true,
  });
  const plan = forLearner(
    await programme(refId(enrolment.course), DEFAULT_LOCALE),
    enrolment as never,
  );
  const optional = plan.lessons.filter((one) => one.objectiveId && known.has(one.objectiveId));
  // Somebody who knows all of it still has the training to finish: with
  // nothing required, there would be nothing to have done.
  if (!optional.length || optional.length === plan.lessons.length) return;
  await payload.update({
    collection: 'enrolments',
    id: enrolmentId,
    data: { optionalLessons: optional.map((one) => Number(one.id)) },
    overrideAccess: true,
  });
  await recount(enrolmentId);
}

/** Lessons that teach an objective, to send somebody back to. */
export const lessonsFor = (plan: Programme, objectiveId: number) =>
  plan.lessons.filter((one) => one.objectiveId === objectiveId);

/** Whether a training has questions to begin with. */
export async function hasDiagnostic(payload: BasePayload, courseId: number): Promise<boolean> {
  const found = await payload.count({
    collection: 'questions',
    where: {
      and: [
        { course: { equals: courseId } },
        { use: { equals: 'diagnostic' } },
        { type: { not_equals: 'free' } },
        { _status: { equals: 'published' } },
      ],
    },
    overrideAccess: true,
  });
  return found.totalDocs > 0;
}

/** What a training teaches, in its own order. */
export async function objectivesOfCourse(
  payload: BasePayload,
  courseId: number,
  locale: Locale,
): Promise<{ id: number; statement: string; critical: boolean }[]> {
  const found = await payload.find({
    collection: 'objectives',
    where: { course: { equals: courseId } },
    locale,
    sort: '_order',
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });
  return found.docs.map((one) => ({
    id: one.id,
    statement: one.statement,
    critical: one.critical === true,
  }));
}
