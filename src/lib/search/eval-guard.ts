import { QUESTION_WORDS, tokens } from './serbian';

/**
 * A ruler must not be made of the thing it measures.
 *
 * "Pitanja na koja odgovara" carries the most weight in the search, and the
 * eval asks questions. Copy one into the other and the page is found
 * because it holds the question, not because the search understood it. The
 * number goes up and nothing got better: round 10 threw away an 88 % for
 * exactly that reason.
 *
 * So two questions are compared as sets of words, folded, with the
 * scaffolding taken out: "Šta je amortizacija?" and "Šta znači
 * amortizacija?" are one question. From 0.6 shared words upwards, one is a
 * copy of the other.
 */
export const TOO_CLOSE = 0.6;

/** The words of a question that say what it is about. */
export function subjectWords(question: string): Set<string> {
  return new Set(tokens(question).filter((word) => !QUESTION_WORDS.has(word)));
}

/** Shared words over all words, from 0 to 1. Two empty sets share nothing. */
export function jaccard(one: Set<string>, two: Set<string>): number {
  if (one.size === 0 || two.size === 0) return 0;
  let shared = 0;
  for (const word of one) if (two.has(word)) shared += 1;
  return shared / (one.size + two.size - shared);
}

export interface Clash {
  question: string;
  evalQuestion: string;
  overlap: number;
}

/** The eval question this one copies, the closest first, or null. */
export function clashWith(question: string, evalQuestions: readonly string[]): Clash | null {
  const words = subjectWords(question);
  let worst: Clash | null = null;
  for (const evalQuestion of evalQuestions) {
    const overlap = jaccard(words, subjectWords(evalQuestion));
    if (overlap >= TOO_CLOSE && overlap > (worst?.overlap ?? 0)) {
      worst = { question, evalQuestion, overlap };
    }
  }
  return worst;
}
