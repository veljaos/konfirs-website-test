import { readNumber } from '@/lib/content-sheet/numbers';
import { cyrillicToLatin } from '@/lib/i18n/transliterate';
import { rightSides, type AskedQuestion } from './draw';

/**
 * Grading.
 *
 * Eight question types and one principle that holds for all of them: an
 * answer that is left out is wrong, never an error. A test somebody ran out
 * of time on has to grade, and it grades on what is there.
 *
 * Text answers are matched after folding: case, accents and runs of space are
 * all ignored, and so is the script, so "Porez na dodatu vrednost" and "porez na dodatu  vrednost"
 * are the same answer. That is deliberate and it is the only forgiveness
 * there is: a misspelling is still wrong.
 *
 * It reads only what the attempt itself holds, so a question corrected in the
 * bank changes nobody's result.
 */

/** What the browser sends back, by the question's position in the attempt. */
export type Answers = Record<string, unknown>;

export interface QuestionResult {
  /** Position in the attempt, as the browser numbered it. */
  position: number;
  points: number;
  earned: number;
  correct: boolean;
  answered: boolean;
  /** A free answer nobody has read yet. */
  waiting: boolean;
}

export interface ObjectiveResult {
  id: number;
  statement: string;
  critical: boolean;
  points: number;
  earned: number;
  percent: number;
  passed: boolean;
}

export interface Grade {
  results: QuestionResult[];
  points: number;
  earned: number;
  /** A whole per cent, which is what the pass mark is written in. */
  percent: number;
  passed: boolean;
  byObjective: ObjectiveResult[];
  /** Whether a person has to read something before this is a result. */
  waiting: boolean;
}

/** Case, accents, script and extra space folded away. */
export function foldAnswer(value: string): string {
  return cyrillicToLatin(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const nothing = { correct: false, answered: false };

/** The positions in the question behind the positions the browser sent. */
function behind(question: AskedQuestion, answer: unknown): number[] {
  return (Array.isArray(answer) ? answer : [])
    .map((value) => question.shown[Number(value)])
    .filter((value): value is number => Number.isInteger(value));
}

/** Whether one answer is right. All of it or none of it: no part marks. */
export function judge(
  question: AskedQuestion,
  answer: unknown,
): { correct: boolean; answered: boolean } {
  switch (question.type) {
    case 'single': {
      // `Number('')` and `Number(null)` are zero, which is the first option.
      if (answer === null || answer === undefined || answer === '') return nothing;
      const position = question.shown[Number(answer)];
      if (position === undefined) return nothing;
      return { correct: question.options?.[position]?.correct === true, answered: true };
    }

    case 'multiple': {
      const chosen = new Set(behind(question, answer));
      if (!chosen.size) return nothing;
      const wanted = (question.options ?? []).flatMap((option, at) => (option.correct ? [at] : []));
      return {
        correct: chosen.size === wanted.length && wanted.every((at) => chosen.has(at)),
        answered: true,
      };
    }

    case 'number': {
      if (answer === null || answer === undefined || answer === '') return nothing;
      // Typed the way it is written here: 2.550.000 and 0,5.
      const given = readNumber(String(answer as string | number)) ?? Number.NaN;
      const wanted = Number(question.answerNumber ?? Number.NaN);
      if (!Number.isFinite(given) || !Number.isFinite(wanted)) {
        return { correct: false, answered: true };
      }
      return {
        correct: Math.abs(given - wanted) <= Math.abs(Number(question.tolerance ?? 0)),
        answered: true,
      };
    }

    case 'text': {
      const given = typeof answer === 'string' ? foldAnswer(answer) : '';
      if (!given) return nothing;
      return {
        correct: (question.accepted ?? []).some((row) => foldAnswer(row.text) === given),
        answered: true,
      };
    }

    case 'order': {
      const given = behind(question, answer);
      if (!given.length) return nothing;
      return {
        correct: given.length === question.shown.length && given.every((one, at) => one === at),
        answered: true,
      };
    }

    case 'match':
    case 'classify': {
      const pairs = question.pairs ?? [];
      const given = Array.isArray(answer) ? answer : [];
      const answered = given.some((one) => one !== null && one !== undefined);
      if (!answered) return nothing;
      const sides = rightSides(question);
      return {
        correct:
          pairs.length > 0 &&
          pairs.every((pair, at) => {
            const one = given[at] as unknown;
            if (one === null || one === undefined) return false;
            return sides[question.shown[Number(one)] ?? -1] === pair.right;
          }),
        answered: true,
      };
    }

    case 'free':
      return { correct: false, answered: typeof answer === 'string' && answer.trim() !== '' };
  }
}

const percentOf = (earned: number, points: number) =>
  // A test whose questions are all worth nothing is a misconfigured test, not
  // a test everybody passed.
  points > 0 ? Math.round((earned / points) * 100) : 0;

export function grade(options: {
  questions: readonly AskedQuestion[];
  answers: Answers;
  passMark: number;
  /** The points a person gave to free answers, by position. */
  given?: Record<string, number> | null;
}): Grade {
  const objectives = new Map<number, ObjectiveResult>();
  const results = options.questions.map((question, position): QuestionResult => {
    const points = Math.max(0, question.points || 0);
    const verdict = judge(question, options.answers[String(position)]);
    let earned = verdict.correct ? points : 0;
    let { correct } = verdict;
    let waiting = false;

    if (question.type === 'free' && verdict.answered) {
      const read = options.given?.[String(position)];
      waiting = typeof read !== 'number';
      earned = Math.min(points, Math.max(0, read ?? 0));
      correct = earned === points && points > 0;
    }

    const goal = question.objective;
    if (goal) {
      const row = objectives.get(goal.id) ?? {
        ...goal,
        points: 0,
        earned: 0,
        percent: 0,
        passed: false,
      };
      row.points += points;
      row.earned += earned;
      objectives.set(goal.id, row);
    }
    return { position, points, earned, correct, answered: verdict.answered, waiting };
  });

  const points = results.reduce((sum, row) => sum + row.points, 0);
  const earned = results.reduce((sum, row) => sum + row.earned, 0);
  const percent = percentOf(earned, points);
  const byObjective = [...objectives.values()].map((row) => {
    const reached = percentOf(row.earned, row.points);
    return { ...row, percent: reached, passed: reached >= options.passMark };
  });

  return {
    results,
    points,
    earned,
    percent,
    // An objective marked as one that must be passed is not made up for by
    // the others.
    passed:
      points > 0 &&
      percent >= options.passMark &&
      byObjective.every((row) => !row.critical || row.passed),
    byObjective,
    waiting: results.some((row) => row.waiting),
  };
}
