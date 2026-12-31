import type { AcceptedText } from '@/lib/legal/store';
import { payloadClient } from '@/lib/payload/client';
import { relationId } from '@/lib/payload/ids';
import { track } from '@/lib/events/track';
import type { SiteKey } from '@/lib/site';
import type { Locale } from '@/lib/i18n/locales';
import { recount } from '../enrol';
import { DEFAULT_PASS_MARK, type AttemptUse } from '../model';
import { drawAttempt, rightSides, seedFrom, type AskedQuestion, type PoolQuestion } from './draw';
import { feedbackOn } from './feedback';
import { grade, type Answers, type Grade, type ObjectiveResult } from './grade';
import { fromBank } from './pool';

/**
 * The life of one attempt, all of it on the server.
 *
 * One engine serves all five uses: the final test, the diagnostic, the check
 * after a module, the practice run before a watched test and the three
 * questions weeks later. They differ in where the questions come from and in
 * what follows from the result, and in nothing else.
 *
 * Four things are decided here and nowhere else, because the browser is not
 * a trustworthy place to decide them:
 *
 *  - which questions a learner gets, written on the attempt when it starts,
 *    whole: what was asked, what was right, and the pass mark of that day;
 *  - when the attempt is due, written at the same moment from the server
 *    clock, so a changed system clock on the learner's computer buys nothing;
 *  - what the attempt scored;
 *  - what a later edit of the test changes about it, which is nothing.
 *
 * The browser is sent prompts and options and nothing else. The correct
 * flags, the accepted answers and the tolerances never cross the wire, not
 * even in a props blob a reader could open in the developer tools.
 */

/** The late mark: a submission after the deadline plus this is refused. */
export const GRACE_SECONDS = 30;

export interface TestRow {
  id: number;
  title?: string | null;
  intro?: string | null;
  proctoring?: string | null;
  passMark?: number | null;
  timeLimitMinutes?: number | null;
  attemptsAllowed?: number | null;
  drawCount?: number | null;
  showAnswers?: boolean | null;
  oneAtATime?: boolean | null;
  bank?: unknown;
  course?: unknown;
}

/** One question as the browser is allowed to see it. */
export interface ShownQuestion {
  position: number;
  type: PoolQuestion['type'];
  prompt: string;
  points: number;
  /** The answers, the steps, or the sides to pick from, as shuffled. */
  options: string[];
  /** What is matched or sorted, in the order it stands on the screen. */
  items: string[];
  situation: string | null;
  document: { id: number; title: string } | null;
}

export interface AttemptRow {
  id: string | number;
  status: string;
  use?: string | null;
  startedAt?: string | null;
  dueAt?: string | null;
  submittedAt?: string | null;
  asked?: unknown;
  answers?: unknown;
  given?: unknown;
  score?: number | null;
  passed?: boolean | null;
  passMark?: number | null;
  byObjective?: unknown;
  waitsForReading?: boolean | null;
  user?: unknown;
  test?: unknown;
  course?: unknown;
  enrolment?: unknown;
  module?: unknown;
  events?: { flag?: string }[] | null;
}

export type StartOutcome =
  | { ok: true; attempt: AttemptRow; resumed: boolean }
  | { ok: false; reason: 'no-enrolment' | 'attempts-spent' | 'needs-proctoring' | 'empty-test' };

export type SubmitOutcome =
  | { ok: true; grade: Grade; status: 'submitted' | 'review'; passed: boolean }
  | { ok: false; reason: 'not-found' | 'already-submitted' | 'too-late' };

/** Level 1 and 2 may only start once consent and the checks are recorded. */
export interface ProctoringStart {
  consentText: string;
  /** Which version of the notice was in force. */
  acceptedTexts?: AcceptedText[];
  userAgent?: string | null;
  screens?: number | null;
  displaySurface?: string | null;
  sebVerified?: boolean;
}

/** The exam as this learner sits it: one arranged without recording has none. */
export const examFor = <T extends { proctoring?: unknown }>(
  test: T,
  enrolment: object | null | undefined,
): T =>
  (enrolment as { unwatched?: unknown } | null)?.unwatched === true
    ? { ...test, proctoring: '0' }
    : test;

function proctoringLevel(test: TestRow): 0 | 1 | 2 {
  const level = Number(test.proctoring ?? 0);
  return level === 1 || level === 2 ? level : 0;
}

/** The questions of an attempt, read back off it. */
export function askedOf(attempt: Pick<AttemptRow, 'asked'>): AskedQuestion[] {
  return Array.isArray(attempt.asked)
    ? (attempt.asked as AskedQuestion[]).filter(
        (one) => one && typeof one === 'object' && Array.isArray(one.shown),
      )
    : [];
}

export function answersOf(attempt: Pick<AttemptRow, 'answers'>): Answers {
  const raw = attempt.answers;
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Answers) : {};
}

export function givenOf(attempt: Pick<AttemptRow, 'given'>): Record<string, number> {
  const raw = attempt.given;
  return raw && typeof raw === 'object' && !Array.isArray(raw)
    ? (raw as Record<string, number>)
    : {};
}

export function objectivesOf(attempt: Pick<AttemptRow, 'byObjective'>): ObjectiveResult[] {
  return Array.isArray(attempt.byObjective) ? (attempt.byObjective as ObjectiveResult[]) : [];
}

export const passMarkOf = (attempt: Pick<AttemptRow, 'passMark'>): number =>
  typeof attempt.passMark === 'number' ? attempt.passMark : DEFAULT_PASS_MARK;

/** One question without its answer. */
export function shown(question: AskedQuestion, position: number): ShownQuestion {
  const written =
    question.type === 'order'
      ? (question.items ?? []).map((one) => one.text)
      : question.type === 'match' || question.type === 'classify'
        ? rightSides(question)
        : (question.options ?? []).map((one) => one.text);
  return {
    position,
    type: question.type,
    prompt: question.prompt,
    points: Math.max(0, question.points || 0),
    options: question.shown.flatMap((at) => (written[at] === undefined ? [] : [written[at]])),
    items:
      question.type === 'match' || question.type === 'classify'
        ? (question.pairs ?? []).map((pair) => pair.left)
        : [],
    situation: question.situation ?? null,
    document: question.document ?? null,
  };
}

/**
 * What the browser gets: the questions in the drawn order, the options in the
 * shuffled order, and no answers.
 */
export const shownQuestions = (attempt: Pick<AttemptRow, 'asked'>): ShownQuestion[] =>
  askedOf(attempt).map(shown);

/** Seconds left, from the server clock. A test with no limit returns null. */
export function secondsLeft(attempt: AttemptRow, now: number): number | null {
  if (!attempt.dueAt) return null;
  const due = Date.parse(attempt.dueAt);
  if (!Number.isFinite(due)) return null;
  return Math.max(0, Math.round((due - now) / 1000));
}

export function overdue(attempt: AttemptRow, now: number): boolean {
  if (!attempt.dueAt) return false;
  const due = Date.parse(attempt.dueAt);
  return Number.isFinite(due) && now > due + GRACE_SECONDS * 1000;
}

/** Everything a new attempt is made of, whatever it is for. */
interface NewAttempt {
  use: AttemptUse;
  userId: number;
  courseId: number | null;
  enrolmentId: number | null;
  testId?: number | null;
  moduleId?: number | null;
  pool: readonly PoolQuestion[];
  count?: number | null;
  seed: number;
  passMark: number;
  minutes?: number | null;
  level?: 0 | 1 | 2;
  proctoring?: ProctoringStart | null;
  now: number;
  site: SiteKey;
}

/** Draw the questions and write the attempt, with everything it will need. */
export async function openAttempt(options: NewAttempt): Promise<AttemptRow> {
  const payload = await payloadClient();
  const minutes = Number(options.minutes ?? 0);
  const level = options.level ?? 0;
  const created = (await payload.create({
    collection: 'testAttempts',
    data: {
      use: options.use,
      user: options.userId,
      ...(options.testId ? { test: options.testId } : {}),
      ...(options.courseId ? { course: options.courseId } : {}),
      ...(options.moduleId ? { module: options.moduleId } : {}),
      ...(options.enrolmentId ? { enrolment: options.enrolmentId } : {}),
      status: 'started',
      startedAt: new Date(options.now).toISOString(),
      ...(minutes > 0 ? { dueAt: new Date(options.now + minutes * 60_000).toISOString() } : {}),
      asked: drawAttempt({
        pool: options.pool,
        count: options.count,
        seed: options.seed,
      }) as never,
      askedFrom: 'start',
      passMark: options.passMark,
      answers: {},
      proctoring: {
        level: String(level) as '0' | '1' | '2',
        ...(options.proctoring
          ? {
              consentAt: new Date(options.now).toISOString(),
              consentText: options.proctoring.consentText,
              acceptedTexts: options.proctoring.acceptedTexts ?? [],
              userAgent: options.proctoring.userAgent ?? null,
              screens: options.proctoring.screens ?? null,
              displaySurface: options.proctoring.displaySurface ?? null,
              sebVerified: options.proctoring.sebVerified ?? false,
            }
          : {}),
      },
    },
    overrideAccess: true,
  })) as unknown as AttemptRow;

  await track({
    kind: 'test_started',
    site: options.site,
    meta: { use: options.use, test: String(options.testId ?? ''), level },
  });
  return created;
}

/** The exam questions of a test: the ones it names, or all of its training. */
export async function examPool(
  test: TestRow,
  courseId: number | null,
  locale: Locale,
): Promise<PoolQuestion[]> {
  const ids = (Array.isArray(test.bank) ? test.bank : [])
    .map(relationId)
    .filter((id): id is number => id !== null);
  const course = courseId ?? relationId(test.course);
  if (!ids.length && course === null) return [];
  return fromBank(await payloadClient(), {
    use: 'exam',
    locale,
    withFree: true,
    ...(ids.length ? { ids } : { course }),
  });
}

/**
 * Start the exam, or hand back the attempt already running.
 *
 * Resuming matters more than it sounds: a learner whose browser crashed
 * halfway through a timed test must come back to the same questions and the
 * same deadline, not to a fresh hour.
 */
export async function startAttempt(options: {
  test: TestRow;
  userId: number;
  courseId: number | null;
  enrolmentId: number | null;
  /** Attempts given by hand, over what the test allows. */
  extraAttempts?: number;
  locale: Locale;
  now: number;
  site: SiteKey;
  proctoring?: ProctoringStart | null;
}): Promise<StartOutcome> {
  const level = proctoringLevel(options.test);
  if (level > 0 && !options.proctoring) return { ok: false, reason: 'needs-proctoring' };

  const rows = await attemptsOf({ testId: options.test.id, userId: options.userId });
  const running = rows.find((row) => row.status === 'started');
  if (running) {
    // A started attempt whose time is up is not a running attempt: it is an
    // attempt waiting to be graded on what it has.
    if (!overdue(running, options.now)) return { ok: true, attempt: running, resumed: true };
    await submitAttempt({
      attemptId: running.id,
      answers: answersOf(running),
      now: options.now,
      site: options.site,
      late: true,
    });
  }

  const spent = running ? rows.length : rows.filter((row) => row.status !== 'started').length;
  if (spent >= allowedAttempts(options.test, options.extraAttempts)) {
    return { ok: false, reason: 'attempts-spent' };
  }

  const pool = await examPool(options.test, options.courseId, options.locale);
  if (!pool.length) return { ok: false, reason: 'empty-test' };

  const attempt = await openAttempt({
    use: 'exam',
    userId: options.userId,
    courseId: options.courseId,
    enrolmentId: options.enrolmentId,
    testId: options.test.id,
    pool,
    count: options.test.drawCount,
    // The seed is the test, the learner and the attempt number, so two
    // attempts differ and a double click cannot fish for easier questions.
    seed: seedFrom(`${String(options.test.id)}:${String(options.userId)}:${String(spent)}`),
    passMark: Number(options.test.passMark ?? DEFAULT_PASS_MARK),
    minutes: options.test.timeLimitMinutes,
    level,
    proctoring: options.proctoring,
    now: options.now,
    site: options.site,
  });
  return { ok: true, attempt, resumed: false };
}

/** How many times one person may sit it. */
export const allowedAttempts = (
  test: Pick<TestRow, 'attemptsAllowed'>,
  extra: number | null | undefined,
): number => Math.max(1, Number(test.attemptsAllowed ?? 1)) + Math.max(0, Number(extra ?? 0));

async function attemptById(id: string | number): Promise<AttemptRow | null> {
  const payload = await payloadClient();
  return (await payload
    .findByID({ collection: 'testAttempts', id, depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as AttemptRow | null;
}

/** Save answers mid-attempt. Only an attempt still running takes them. */
export async function saveAnswers(options: {
  attemptId: string | number;
  userId: number;
  answers: Answers;
  now: number;
}): Promise<boolean> {
  const row = await attemptById(options.attemptId);
  if (!row || row.status !== 'started') return false;
  if (relationId(row.user) !== options.userId) return false;

  const payload = await payloadClient();
  await payload.update({
    collection: 'testAttempts',
    id: options.attemptId,
    data: { answers: { ...answersOf(row), ...options.answers } },
    overrideAccess: true,
  });
  return true;
}

/**
 * Grade and close an attempt.
 *
 * An attempt with a flag is marked `review` and the learner is told it is
 * being looked at, and so is one with an answer a person has to read. The
 * score is still written, because annulling a test is a person's decision
 * and that person needs to see what it scored.
 */
export async function submitAttempt(options: {
  attemptId: string | number;
  answers: Answers;
  now: number;
  site: SiteKey;
  /** A submission the server itself made when the clock ran out. */
  late?: boolean;
}): Promise<SubmitOutcome> {
  const row = await attemptById(options.attemptId);
  if (!row) return { ok: false, reason: 'not-found' };
  if (row.status !== 'started') return { ok: false, reason: 'already-submitted' };

  // Not an error the learner can fix, but it must not grade as if it had
  // arrived on time: the server grades what it already holds.
  const tooLate = !options.late && overdue(row, options.now);
  const answers = tooLate ? answersOf(row) : { ...answersOf(row), ...options.answers };

  const payload = await payloadClient();
  const result = gradeOf({ ...row, answers });
  const use = (row.use ?? 'exam') as AttemptUse;
  const flagged = (row.events ?? []).some((event) => event.flag && event.flag !== 'ok');
  const review = use === 'exam' && (flagged || result.waiting);
  const status: 'submitted' | 'review' = review ? 'review' : 'submitted';

  await payload.update({
    collection: 'testAttempts',
    id: row.id,
    data: {
      status,
      answers,
      submittedAt: new Date(options.now).toISOString(),
      score: result.percent,
      passed: result.passed,
      byObjective: result.byObjective as never,
      waitsForReading: use === 'exam' && result.waiting,
    },
    overrideAccess: true,
  });

  // A passed test can finish a training, so progress is recounted here and
  // not left to the next page load.
  const enrolmentId = relationId(row.enrolment);
  if (enrolmentId !== null) {
    if (use === 'exam' && status === 'submitted') await recount(enrolmentId);
    if (use === 'diagnostic') {
      const { applyDiagnostic } = await import('../flow');
      await applyDiagnostic(enrolmentId, result.byObjective);
    }
  }

  await track({
    kind: 'test_submitted',
    site: options.site,
    meta: {
      use,
      test: String(relationId(row.test) ?? ''),
      score: result.percent,
      passed: result.passed,
      review,
    },
  });

  return tooLate
    ? { ok: false, reason: 'too-late' }
    : { ok: true, grade: result, status, passed: result.passed };
}

/** What an attempt comes to, from what the attempt itself holds. */
export const gradeOf = (row: AttemptRow): Grade =>
  grade({
    questions: askedOf(row),
    answers: answersOf(row),
    passMark: passMarkOf(row),
    given: givenOf(row),
  });

/** Somebody's exam attempts at one test, newest first. */
export async function attemptsOf(options: {
  testId: string | number;
  userId: string | number;
}): Promise<AttemptRow[]> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'testAttempts',
    where: {
      and: [
        { user: { equals: options.userId } },
        { test: { equals: options.testId } },
        { use: { equals: 'exam' } },
      ],
    },
    sort: '-createdAt',
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });
  return found.docs as unknown as AttemptRow[];
}

/** Somebody's attempts of another use, within one enrolment, newest first. */
export async function attemptsWithin(options: {
  enrolmentId: string | number;
  use: AttemptUse;
  moduleId?: number | null;
}): Promise<AttemptRow[]> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'testAttempts',
    where: {
      and: [
        { enrolment: { equals: options.enrolmentId } },
        { use: { equals: options.use } },
        ...(options.moduleId ? [{ module: { equals: options.moduleId } }] : []),
      ],
    },
    sort: '-createdAt',
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });
  return found.docs as unknown as AttemptRow[];
}

/** The rules of the test a training points at. */
export async function testOf(options: {
  testId: string | number;
  locale: Locale;
}): Promise<TestRow | null> {
  const payload = await payloadClient();
  return (await payload
    .findByID({
      collection: 'tests',
      id: options.testId,
      locale: options.locale,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null)) as unknown as TestRow | null;
}

export interface ReviewedQuestion {
  position: number;
  prompt: string;
  type: PoolQuestion['type'];
  objective: string | null;
  points: number;
  earned: number;
  /** What the learner wrote, in words rather than positions. */
  given: string;
  /** What was right. Empty when the test does not show answers. */
  right: string;
  correct: boolean;
  waiting: boolean;
  explanation: string | null;
  notes: { text: string; feedback: string; chosen: boolean; correct: boolean }[];
}

/**
 * An attempt, written out for a person to read.
 *
 * This runs only for an attempt that is already graded. A test that hides
 * its answers hands back the same list with everything that tells them left
 * out, so a page cannot leak them by forgetting to check a flag.
 */
export function reviewAttempt(options: {
  attempt: AttemptRow;
  showAnswers: boolean;
}): ReviewedQuestion[] {
  const answers = answersOf(options.attempt);
  const result = gradeOf(options.attempt);
  return askedOf(options.attempt).map((question, position) => {
    const row = result.results[position];
    const said = feedbackOn(question, answers[String(position)]);
    return {
      position,
      prompt: question.prompt,
      type: question.type,
      objective: question.objective?.statement ?? null,
      points: row?.points ?? 0,
      earned: row?.earned ?? 0,
      given: said.given,
      right: options.showAnswers ? said.right : '',
      correct: row?.correct ?? false,
      waiting: row?.waiting ?? false,
      explanation: options.showAnswers ? said.explanation : null,
      notes: options.showAnswers ? said.notes.filter((one) => one.feedback) : [],
    };
  });
}
