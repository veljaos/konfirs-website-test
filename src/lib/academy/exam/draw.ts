import type { QuestionType } from '../model';

/**
 * Drawing and shuffling a test, and grading what comes back.
 *
 * All of it is pure, and all of it runs on the server only. The browser is
 * sent the prompts and the options and never the answers, so a test cannot be
 * read out of the page source; the drawn order is written on the attempt, so
 * a reloaded page is the same test rather than a new one.
 */

export interface PoolQuestion {
  type: QuestionType;
  prompt: string;
  points: number;
  options?: { text: string; correct?: boolean | null }[] | null;
  answerNumber?: number | null;
  tolerance?: number | null;
  accepted?: { text: string }[] | null;
  explanation?: string | null;
}

/** One question as the attempt holds it: which pool index, in which order. */
export interface DrawnQuestion {
  /** The question's position in the test's pool. */
  index: number;
  /** The option order for this attempt, as pool positions. */
  options: number[];
}

/**
 * A pseudo-random generator from a seed, so a draw can be repeated.
 *
 * `Math.random` would mean a reloaded attempt is a different test, and a test
 * nobody can reproduce is a test nobody can check afterwards. This is
 * mulberry32: short, fast, and good enough to shuffle twenty questions.
 */
export function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A seed from a string, so an attempt id can be the seed. */
export function seedFrom(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Fisher-Yates, with the generator passed in. */
export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const out = [...items];
  for (let index = out.length - 1; index > 0; index -= 1) {
    const other = Math.floor(random() * (index + 1));
    const a = out[index] as T;
    const b = out[other] as T;
    out[index] = b;
    out[other] = a;
  }
  return out;
}

/**
 * Draw an attempt: `count` questions from the pool, shuffled, each with its
 * options shuffled.
 *
 * A `count` larger than the pool, or missing, draws the whole pool. The order
 * is still shuffled, because two people sitting next to each other should not
 * be looking at the same question at the same moment.
 */
export function drawAttempt(options: {
  pool: readonly PoolQuestion[];
  count?: number | null;
  seed: number;
}): DrawnQuestion[] {
  const random = seeded(options.seed);
  const indexes = shuffle(
    options.pool.map((_, index) => index),
    random,
  );
  const wanted =
    options.count && options.count > 0 ? Math.min(options.count, indexes.length) : indexes.length;

  return indexes.slice(0, wanted).map((index) => {
    const question = options.pool[index];
    const optionCount = question?.options?.length ?? 0;
    return {
      index,
      options: optionCount
        ? shuffle(
            Array.from({ length: optionCount }, (_, position) => position),
            random,
          )
        : [],
    };
  });
}
