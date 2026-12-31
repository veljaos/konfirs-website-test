import type { QuestionType } from '../model';

/**
 * Drawing and shuffling a test, and grading what comes back.
 *
 * All of it is pure, and all of it runs on the server only. The browser is
 * sent the prompts and the options and never the answers, so a test cannot be
 * read out of the page source; the drawn order is written on the attempt, so
 * a reloaded page is the same test rather than a new one.
 */

export interface QuestionObjective {
  id: number;
  statement: string;
  critical: boolean;
}

/** A question as it stands in the bank on the day it is drawn. */
export interface PoolQuestion {
  id?: number | null;
  /** When this wording was saved, so an old attempt says which one it saw. */
  version?: string | null;
  type: QuestionType;
  prompt: string;
  points: number;
  options?: { text: string; correct?: boolean | null; feedback?: string | null }[] | null;
  answerNumber?: number | null;
  tolerance?: number | null;
  accepted?: { text: string }[] | null;
  /** The steps, written in the right order. */
  items?: { text: string }[] | null;
  /** What is matched or sorted, and what it belongs to. */
  pairs?: { left: string; right: string }[] | null;
  explanation?: string | null;
  objective?: QuestionObjective | null;
  /** The case the question is about, as it was told. */
  situation?: string | null;
  document?: { id: number; title: string } | null;
}

/**
 * A question as one person got it.
 *
 * The whole question is kept, with its answers, and not where it stood in
 * the test: a test that is edited afterwards must not change what somebody
 * was asked, what they answered or what they scored.
 */
export interface AskedQuestion extends PoolQuestion {
  /** The order the choices were shown in, as positions in the question. */
  shown: number[];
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

/** The groups or the right-hand sides, each once, in the order written. */
export function rightSides(question: Pick<PoolQuestion, 'pairs'>): string[] {
  return [...new Set((question.pairs ?? []).map((pair) => pair.right))];
}

/** How many things there are to put in an order on the screen. */
function choices(question: PoolQuestion): number {
  switch (question.type) {
    case 'single':
    case 'multiple':
      return question.options?.length ?? 0;
    case 'order':
      return question.items?.length ?? 0;
    case 'match':
    case 'classify':
      return rightSides(question).length;
    default:
      return 0;
  }
}

/** One question, with its choices shuffled. The groups of a sorting stay put. */
export function ask(question: PoolQuestion, random: () => number): AskedQuestion {
  const plain = Array.from({ length: choices(question) }, (_, position) => position);
  if (question.type === 'classify') return { ...question, shown: plain };
  const mixed = shuffle(plain, random);
  // Steps that happen to come out in the right order would be no question.
  if (question.type === 'order' && plain.length > 1 && mixed.every((one, at) => one === at)) {
    mixed.push(mixed.shift() as number);
  }
  return { ...question, shown: mixed };
}

/**
 * Draw an attempt: `count` questions from the pool, each with its choices
 * shuffled, spread over the objectives.
 *
 * The questions are taken one from each objective in turn, the ones that
 * must be passed first, so nobody passes on three questions about the same
 * thing. A `count` larger than the pool, or missing, draws all of it.
 */
export function drawAttempt(options: {
  pool: readonly PoolQuestion[];
  count?: number | null;
  seed: number;
}): AskedQuestion[] {
  const random = seeded(options.seed);
  const groups = new Map<string, PoolQuestion[]>();
  for (const question of shuffle(options.pool, random)) {
    const key = String(question.objective?.id ?? 'none');
    groups.set(key, [...(groups.get(key) ?? []), question]);
  }
  const inTurn = [...groups.values()].sort(
    (a, b) =>
      Number(b[0]?.objective?.critical ?? false) - Number(a[0]?.objective?.critical ?? false),
  );
  const spread: PoolQuestion[] = [];
  for (let round = 0; spread.length < options.pool.length; round += 1) {
    for (const group of inTurn) if (group[round]) spread.push(group[round] as PoolQuestion);
  }
  const wanted =
    options.count && options.count > 0 ? Math.min(options.count, spread.length) : spread.length;
  return shuffle(spread.slice(0, wanted), random).map((question) => ask(question, random));
}
