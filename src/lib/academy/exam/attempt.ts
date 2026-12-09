import { payloadClient } from '@/lib/payload/client';
import { refId, relationId } from '@/lib/payload/ids';
import { track } from '@/lib/events/track';
import type { SiteKey } from '@/lib/site';
import type { Locale } from '@/lib/i18n/locales';
import { recount } from '../enrol';
import { drawAttempt, seedFrom, type DrawnQuestion, type PoolQuestion } from './draw';
import { grade, type Answers, type Grade } from './grade';

/**
 * The life of one attempt, all of it on the server.
 *
 * Three things are decided here and nowhere else, because the browser is not
 * a trustworthy place to decide them:
 *
 *  - which questions a learner gets, written on the attempt when it starts;
 *  - when the attempt is due, written at the same moment from the server
 *    clock, so a changed system clock on the learner's computer buys nothing;
 *  - what the attempt scored.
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
  questions?: PoolQuestion[] | null;
  course?: unknown;
}

/** One question as the browser is allowed to see it. */
export interface ShownQuestion {
  position: number;
  type: PoolQuestion['type'];
  prompt: string;
  points: number;
  options: string[];
}

export interface AttemptRow {
  id: string | number;
  status: string;
  startedAt?: string | null;
  dueAt?: string | null;
  submittedAt?: string | null;
  drawn?: unknown;
  answers?: unknown;
  score?: number | null;
  passed?: boolean | null;
}

export type StartOutcome =
  | { ok: true; attempt: AttemptRow; resumed: boolean }
  | { ok: false; reason: 'no-enrolment' | 'attempts-spent' | 'needs-proctoring' | 'empty-test' };

export type SubmitOutcome =
  | { ok: true; grade: Grade; status: 'submitted' | 'review'; passed: boolean }
  | { ok: false; reason: 'not-found' | 'already-submitted' | 'too-late' };

function proctoringLevel(test: TestRow): 0 | 1 | 2 {
  const level = Number(test.proctoring ?? 0);
  return level === 1 || level === 2 ? level : 0;
}

/** The pool, as the grader wants it, from the row Payload returned. */
export function poolOf(test: TestRow): PoolQuestion[] {
  return (test.questions ?? []).map((question) => ({
    type: question.type,
    prompt: String(question.prompt ?? ''),
    points: Number(question.points ?? 0),
    options: question.options ?? null,
    answerNumber: question.answerNumber ?? null,
    tolerance: question.tolerance ?? null,
    accepted: question.accepted ?? null,
    explanation: question.explanation ?? null,
  }));
}

/** The drawn list, read back off an attempt and checked on the way. */
export function drawnOf(attempt: AttemptRow): DrawnQuestion[] {
  const raw = attempt.drawn;
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((row) => {
    if (!row || typeof row !== 'object') return [];
    const index = Number((row as { index?: unknown }).index);
    const options = (row as { options?: unknown }).options;
    if (!Number.isInteger(index) || index < 0) return [];
    return [
      {
        index,
        options: Array.isArray(options) ? options.map((value) => Number(value)) : [],
      },
    ];
  });
}

export function answersOf(attempt: AttemptRow): Answers {
  const raw = attempt.answers;
  return raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Answers) : {};
}

/**
 * What the browser gets: the questions in the drawn order, the options in the
 * shuffled order, and no answers.
 */
export function shownQuestions(test: TestRow, attempt: AttemptRow): ShownQuestion[] {
  const pool = poolOf(test);
  return drawnOf(attempt).flatMap((drawn, position) => {
    const question = pool[drawn.index];
    if (!question) return [];
    const options = question.options ?? [];
    return [
      {
        position,
        type: question.type,
        prompt: question.prompt,
        points: Math.max(0, question.points || 0),
        options: drawn.options.flatMap((poolPosition) => {
          const option = options[poolPosition];
          return option ? [String(option.text ?? '')] : [];
        }),
      },
    ];
  });
}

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

/**
 * Start an attempt, or hand back the one already running.
 *
 * Resuming matters more than it sounds: a learner whose browser crashed
 * halfway through a timed test must come back to the same questions and the
 * same deadline, not to a fresh hour.
 */
export async function startAttempt(options: {
  test: TestRow;
  userId: number;
  enrolmentId: number | null;
  now: number;
  site: SiteKey;
  /** Level 1 and 2 may only start once consent and the checks are recorded. */
  proctoring?: {
    consentText: string;
    userAgent?: string | null;
    screens?: number | null;
    displaySurface?: string | null;
    sebVerified?: boolean;
  } | null;
}): Promise<StartOutcome> {
  const payload = await payloadClient();
  const pool = poolOf(options.test);
  if (!pool.length) return { ok: false, reason: 'empty-test' };

  const level = proctoringLevel(options.test);
  if (level > 0 && !options.proctoring) return { ok: false, reason: 'needs-proctoring' };

  const existing = await payload.find({
    collection: 'testAttempts',
    where: {
      and: [{ user: { equals: options.userId } }, { test: { equals: options.test.id } }],
    },
    sort: '-createdAt',
    limit: 100,
    depth: 0,
    overrideAccess: true,
  });

  const rows = existing.docs as unknown as AttemptRow[];
  const running = rows.find((row) => row.status === 'started');
  if (running) {
    // A started attempt whose time is up is not a running attempt: it is an
    // attempt waiting to be graded on what it has.
    if (overdue(running, options.now)) {
      await submitAttempt({
        test: options.test,
        attemptId: running.id,
        answers: answersOf(running),
        now: options.now,
        site: options.site,
        late: true,
      });
    } else {
      return { ok: true, attempt: running, resumed: true };
    }
  }

  const spent = rows.filter((row) => row.status !== 'started').length;
  const allowed = Math.max(1, Number(options.test.attemptsAllowed ?? 1));
  if (spent >= allowed) return { ok: false, reason: 'attempts-spent' };

  const minutes = Number(options.test.timeLimitMinutes ?? 0);
  // The seed is the test, the learner and the attempt number, so the draw is
  // reproducible from the row alone and two attempts differ.
  const seed = seedFrom(`${options.test.id}:${options.userId}:${spent}`);
  const drawn = drawAttempt({ pool, count: options.test.drawCount, seed });

  const created = (await payload.create({
    collection: 'testAttempts',
    data: {
      user: options.userId,
      test: options.test.id,
      ...(options.enrolmentId ? { enrolment: options.enrolmentId } : {}),
      status: 'started',
      startedAt: new Date(options.now).toISOString(),
      ...(minutes > 0 ? { dueAt: new Date(options.now + minutes * 60_000).toISOString() } : {}),
      drawn,
      answers: {},
      proctoring: {
        level: String(level) as '0' | '1' | '2',
        ...(options.proctoring
          ? {
              consentAt: new Date(options.now).toISOString(),
              consentText: options.proctoring.consentText,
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
    meta: { test: String(options.test.id), level },
  });

  return { ok: true, attempt: created, resumed: false };
}

/** Save answers mid-attempt. Only an attempt still running takes them. */
export async function saveAnswers(options: {
  attemptId: string | number;
  userId: number;
  answers: Answers;
  now: number;
}): Promise<boolean> {
  const payload = await payloadClient();
  const row = (await payload
    .findByID({ collection: 'testAttempts', id: options.attemptId, depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as (AttemptRow & { user?: unknown }) | null;

  if (!row || row.status !== 'started') return false;
  if (relationId(row.user) !== options.userId) return false;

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
 * being looked at. The score is still written, because annulling a test is a
 * person's decision and that person needs to see what it scored.
 */
export async function submitAttempt(options: {
  test: TestRow;
  attemptId: string | number;
  answers: Answers;
  now: number;
  site: SiteKey;
  /** A submission the server itself made when the clock ran out. */
  late?: boolean;
}): Promise<SubmitOutcome> {
  const payload = await payloadClient();
  const row = (await payload
    .findByID({ collection: 'testAttempts', id: options.attemptId, depth: 0, overrideAccess: true })
    .catch(() => null)) as unknown as
    (AttemptRow & { events?: { flag?: string }[] | null; enrolment?: unknown }) | null;

  if (!row) return { ok: false, reason: 'not-found' };
  if (row.status !== 'started') return { ok: false, reason: 'already-submitted' };
  if (!options.late && overdue(row, options.now)) {
    // Not an error the learner can fix, but it must not grade as if it had
    // arrived on time: the server grades what it already holds.
    const stored = answersOf(row);
    const outcome = await closeAttempt({
      payload,
      test: options.test,
      row,
      answers: stored,
      now: options.now,
      site: options.site,
    });
    return outcome.ok ? { ok: false, reason: 'too-late' } : outcome;
  }

  return closeAttempt({
    payload,
    test: options.test,
    row,
    answers: { ...answersOf(row), ...options.answers },
    now: options.now,
    site: options.site,
  });
}

async function closeAttempt(options: {
  payload: Awaited<ReturnType<typeof payloadClient>>;
  test: TestRow;
  row: AttemptRow & { events?: { flag?: string }[] | null; enrolment?: unknown };
  answers: Answers;
  now: number;
  site: SiteKey;
}): Promise<SubmitOutcome> {
  const result = grade({
    pool: poolOf(options.test),
    drawn: drawnOf(options.row),
    answers: options.answers,
    passMark: Number(options.test.passMark ?? 70),
  });

  const flagged = (options.row.events ?? []).some((event) => event.flag && event.flag !== 'ok');
  const status: 'submitted' | 'review' = flagged ? 'review' : 'submitted';

  await options.payload.update({
    collection: 'testAttempts',
    id: options.row.id,
    data: {
      status,
      answers: options.answers,
      submittedAt: new Date(options.now).toISOString(),
      score: result.percent,
      passed: result.passed,
    },
    overrideAccess: true,
  });

  // A passed test can finish a training, so progress is recounted here and
  // not left to the next page load.
  const enrolmentId = relationId(options.row.enrolment);
  if (enrolmentId !== null && status === 'submitted') await recount(enrolmentId);

  await track({
    kind: 'test_submitted',
    site: options.site,
    meta: {
      test: String(options.test.id),
      score: result.percent,
      passed: result.passed,
      review: flagged,
    },
  });

  return { ok: true, grade: result, status, passed: result.passed };
}

/** The best graded attempt, which is what a completion rule asks about. */
export async function bestScore(options: {
  testId: string | number;
  userId: number;
}): Promise<{ score: number; passed: boolean } | null> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'testAttempts',
    where: {
      and: [
        { user: { equals: options.userId } },
        { test: { equals: options.testId } },
        { status: { in: ['submitted', 'accepted'] } },
      ],
    },
    sort: '-score',
    limit: 1,
    depth: 0,
    overrideAccess: true,
  });
  const row = found.docs[0] as unknown as AttemptRow | undefined;
  if (!row) return null;
  return { score: Number(row.score ?? 0), passed: row.passed === true };
}

/** The test a training points at, with its questions, in one read. */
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

export { refId };

export interface ReviewedQuestion {
  position: number;
  prompt: string;
  type: PoolQuestion['type'];
  /** What the learner wrote, in words rather than positions. */
  given: string;
  /** What was right. Empty when the test does not show answers. */
  right: string;
  correct: boolean;
  explanation: string | null;
}

/**
 * An attempt, written out for a person to read.
 *
 * This runs only for an attempt that is already graded, and only when the
 * test says the answers may be shown: a test that hides them hands back the
 * same list with the right answers left empty, so a page cannot leak them by
 * forgetting to check a flag.
 */
export function reviewAttempt(options: {
  test: TestRow;
  attempt: AttemptRow;
  showAnswers: boolean;
}): ReviewedQuestion[] {
  const pool = poolOf(options.test);
  const drawn = drawnOf(options.attempt);
  const answers = answersOf(options.attempt);
  const result = grade({
    pool,
    drawn,
    answers,
    passMark: Number(options.test.passMark ?? 70),
  });

  return drawn.flatMap((row, position) => {
    const question = pool[row.index];
    if (!question) return [];
    const options_ = question.options ?? [];
    const answer = answers[String(position)];
    const text = (poolPosition: number | undefined) =>
      poolPosition === undefined ? '' : String(options_[poolPosition]?.text ?? '');

    let given = '';
    let right = '';
    switch (question.type) {
      case 'single':
        given = text(row.options[Number(answer)]);
        right = options_
          .flatMap((option) => (option.correct ? [String(option.text)] : []))
          .join(', ');
        break;
      case 'multiple':
        given = (Array.isArray(answer) ? answer : [])
          .map((value) => text(row.options[Number(value)]))
          .filter(Boolean)
          .join(', ');
        right = options_
          .flatMap((option) => (option.correct ? [String(option.text)] : []))
          .join(', ');
        break;
      case 'number':
        given = answer === undefined || answer === null ? '' : String(answer);
        right = String(question.answerNumber ?? '');
        break;
      case 'text':
        given = typeof answer === 'string' ? answer : '';
        right = (question.accepted ?? []).map((row_) => row_.text).join(' / ');
        break;
    }

    return [
      {
        position,
        prompt: question.prompt,
        type: question.type,
        given,
        right: options.showAnswers ? right : '',
        correct: result.results[position]?.correct === true,
        explanation: options.showAnswers ? (question.explanation ?? null) : null,
      },
    ];
  });
}

/** Every attempt one learner made at one test, newest first. */
export async function attemptsOf(options: {
  testId: string | number;
  userId: number;
}): Promise<AttemptRow[]> {
  const payload = await payloadClient();
  const found = await payload.find({
    collection: 'testAttempts',
    where: {
      and: [{ user: { equals: options.userId } }, { test: { equals: options.testId } }],
    },
    sort: '-createdAt',
    limit: 50,
    depth: 0,
    overrideAccess: true,
  });
  return found.docs as unknown as AttemptRow[];
}
