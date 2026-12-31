import { DEFAULT_PASS_MARK, type CompletionRule } from './model';

/**
 * Has this learner finished?
 *
 * The rule is a field on the training, so this is the one function that knows
 * what each rule means. It is pure on purpose: every branch is covered by a
 * test, because a learner who is told they have not finished when they have
 * is the complaint that is hardest to answer afterwards.
 *
 * `combination` means every requirement that is switched on has to be met. A
 * combination with nothing switched on is not finished by anything, which is
 * a misconfigured training rather than a free pass.
 */
export interface CompletionInput {
  rule: CompletionRule;
  /** Per cent needed on the final test, when the rule uses one. */
  minScore?: number | null;
  needsLessons?: boolean | null;
  needsTest?: boolean | null;
  needsAttendance?: boolean | null;
}

export interface CompletionState {
  lessonsTotal: number;
  lessonsDone: number;
  /** The best accepted score, in per cent, or null when no attempt counts. */
  bestScore: number | null;
  sessionsTotal: number;
  sessionsAttended: number;
}

export interface CompletionVerdict {
  finished: boolean;
  /** What is still missing, as keys the page turns into sentences. */
  missing: ('lessons' | 'test' | 'attendance')[];
}

function lessonsDone(state: CompletionState): boolean {
  // A training with no lessons cannot be finished by reading lessons: that is
  // a training that is not written yet, not one everybody has passed.
  return state.lessonsTotal > 0 && state.lessonsDone >= state.lessonsTotal;
}

function testPassed(state: CompletionState, minScore: number): boolean {
  return state.bestScore !== null && state.bestScore >= minScore;
}

function attended(state: CompletionState): boolean {
  return state.sessionsTotal > 0 && state.sessionsAttended >= state.sessionsTotal;
}

export function completion(input: CompletionInput, state: CompletionState): CompletionVerdict {
  const minScore = typeof input.minScore === 'number' ? input.minScore : DEFAULT_PASS_MARK;
  const missing: CompletionVerdict['missing'] = [];

  const check = (needLessons: boolean, needTest: boolean, needAttendance: boolean) => {
    if (needLessons && !lessonsDone(state)) missing.push('lessons');
    if (needTest && !testPassed(state, minScore)) missing.push('test');
    if (needAttendance && !attended(state)) missing.push('attendance');
  };

  switch (input.rule) {
    case 'lessons':
      check(true, false, false);
      break;
    case 'test':
      check(false, true, false);
      break;
    case 'attendance':
      check(false, false, true);
      break;
    case 'combination': {
      const needLessons = input.needsLessons !== false;
      const needTest = input.needsTest !== false;
      const needAttendance = input.needsAttendance === true;
      if (!needLessons && !needTest && !needAttendance) {
        // Nothing is required, so nothing can be met. Say so rather than
        // handing out a document for a rule nobody wrote.
        return { finished: false, missing: ['lessons'] };
      }
      check(needLessons, needTest, needAttendance);
      break;
    }
  }

  return { finished: missing.length === 0, missing };
}

/** The progress figure shown in "Moje obuke": lessons done, as a per cent. */
export function progressPercent(
  state: Pick<CompletionState, 'lessonsTotal' | 'lessonsDone'>,
): number {
  if (state.lessonsTotal <= 0) return 0;
  const ratio = state.lessonsDone / state.lessonsTotal;
  return Math.max(0, Math.min(100, Math.round(ratio * 100)));
}

/**
 * Whether a lesson is open yet, when the training unlocks them in order.
 *
 * The first lesson is always open, and a lesson is open once the one before
 * it is done. A preview lesson is open to anybody and never passes through
 * here.
 */
export function unlocked(options: {
  sequential: boolean;
  index: number;
  doneIds: ReadonlySet<string>;
  lessonIds: readonly string[];
  /** Lessons the diagnostic made optional: they are not waited for. */
  optionalIds?: ReadonlySet<string>;
}): boolean {
  if (!options.sequential) return true;
  if (options.index <= 0) return true;
  const before = options.lessonIds
    .slice(0, options.index)
    .findLast((id) => !options.optionalIds?.has(id));
  return before === undefined || options.doneIds.has(before);
}

/** The 90 % rule: a video lesson is done when nine tenths of it was watched. */
export const VIDEO_DONE_RATIO = 0.9;

/**
 * How much of a video was actually watched.
 *
 * The player sends the seconds it played, not the position of the handle, so
 * dragging to the end adds nothing. The ratio is capped at one because a
 * second watch should not count twice.
 */
export function watchedRatio(watchedSeconds: number, durationSeconds: number): number {
  if (!Number.isFinite(durationSeconds) || durationSeconds <= 0) return 0;
  const ratio = Math.max(0, watchedSeconds) / durationSeconds;
  return Math.min(1, Number(ratio.toFixed(4)));
}
