import type { DrawnQuestion, PoolQuestion } from './draw';

/**
 * Grading.
 *
 * Four question types, four rules, and one principle that holds for all of
 * them: an answer that is left out is wrong, never an error. A test somebody
 * ran out of time on has to grade, and it grades on what is there.
 *
 * Text answers are matched after folding: case, accents and runs of space are
 * all ignored, so "Porez na dodatu vrednost" and "porez na dodatu  vrednost"
 * are the same answer. That is deliberate and it is the only forgiveness
 * there is: a misspelling is still wrong.
 */

/** What the browser sends back, by the question's position in the attempt. */
export type Answers = Record<string, unknown>;

export interface QuestionResult {
  /** Position in the attempt, as the browser numbered it. */
  position: number;
  /** Position in the test's pool, for showing the right answer afterwards. */
  index: number;
  points: number;
  earned: number;
  correct: boolean;
  answered: boolean;
}

export interface Grade {
  results: QuestionResult[];
  points: number;
  earned: number;
  /** A whole per cent, which is what the pass mark is written in. */
  percent: number;
  passed: boolean;
}

/** Case, accents and extra space folded away. */
export function foldAnswer(value: string): string {
  return value.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function gradeOne(
  question: PoolQuestion,
  drawn: DrawnQuestion,
  answer: unknown,
): { earned: number; correct: boolean; answered: boolean } {
  const points = Math.max(0, question.points || 0);

  switch (question.type) {
    case 'single': {
      const options = question.options ?? [];
      // The browser answers with a position in the shuffled order, which is
      // turned back into a position in the pool before anything is compared.
      const shown = Number(answer);
      if (!Number.isInteger(shown) || shown < 0 || shown >= drawn.options.length) {
        return { earned: 0, correct: false, answered: false };
      }
      const poolPosition = drawn.options[shown];
      const correct = options[poolPosition ?? -1]?.correct === true;
      return { earned: correct ? points : 0, correct, answered: true };
    }

    case 'multiple': {
      const options = question.options ?? [];
      const shown = Array.isArray(answer) ? answer : [];
      if (!shown.length) return { earned: 0, correct: false, answered: false };

      const chosen = new Set(
        shown
          .map((value) => drawn.options[Number(value)])
          .filter((value): value is number => Number.isInteger(value)),
      );
      const wanted = new Set(
        options.flatMap((option, position) => (option.correct === true ? [position] : [])),
      );
      // All of the right ones and none of the wrong ones. Partial credit is
      // not given, because a test with a pass mark already measures partly.
      const correct =
        chosen.size === wanted.size && [...chosen].every((position) => wanted.has(position));
      return { earned: correct ? points : 0, correct, answered: true };
    }

    case 'number': {
      if (answer === null || answer === undefined || answer === '') {
        return { earned: 0, correct: false, answered: false };
      }
      const given = Number(answer);
      if (!Number.isFinite(given)) return { earned: 0, correct: false, answered: true };
      const wanted = Number(question.answerNumber ?? Number.NaN);
      if (!Number.isFinite(wanted)) return { earned: 0, correct: false, answered: true };
      const tolerance = Math.abs(Number(question.tolerance ?? 0));
      const correct = Math.abs(given - wanted) <= tolerance;
      return { earned: correct ? points : 0, correct, answered: true };
    }

    case 'text': {
      const given = typeof answer === 'string' ? foldAnswer(answer) : '';
      if (!given) return { earned: 0, correct: false, answered: false };
      const accepted = (question.accepted ?? []).map((row) => foldAnswer(row.text));
      const correct = accepted.includes(given);
      return { earned: correct ? points : 0, correct, answered: true };
    }
  }
}

export function grade(options: {
  pool: readonly PoolQuestion[];
  drawn: readonly DrawnQuestion[];
  answers: Answers;
  passMark: number;
}): Grade {
  const results: QuestionResult[] = [];
  let points = 0;
  let earned = 0;

  options.drawn.forEach((drawn, position) => {
    const question = options.pool[drawn.index];
    if (!question) return;
    const outcome = gradeOne(question, drawn, options.answers[String(position)]);
    const worth = Math.max(0, question.points || 0);
    points += worth;
    earned += outcome.earned;
    results.push({
      position,
      index: drawn.index,
      points: worth,
      earned: outcome.earned,
      correct: outcome.correct,
      answered: outcome.answered,
    });
  });

  // A test whose questions are all worth nothing is a misconfigured test, not
  // a test everybody passed.
  const percent = points > 0 ? Math.round((earned / points) * 100) : 0;
  return { results, points, earned, percent, passed: points > 0 && percent >= options.passMark };
}
