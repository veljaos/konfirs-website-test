import { describe, expect, it } from 'vitest';
import { TOO_CLOSE, clashWith, jaccard, subjectWords } from '../eval-guard';
import { EVAL_QUESTIONS } from '../eval-questions';
import { PAGE_METADATA } from '../metadata';
import holdout from '../../../../fixtures/search-eval-holdout.json';

describe('two questions, compared', () => {
  it('sees through diacritics, case and the words a question is made of', () => {
    expect(clashWith('ŠTA JE AMORTIZACIJA?', ['sta znaci amortizacija'])?.overlap).toBe(1);
    expect(clashWith('Treba mi pisano mišljenje', ['da li mogu dobiti pisano misljenje'])).not.toBe(
      null,
    );
  });

  it('leaves two questions about one subject alone', () => {
    expect(clashWith('Ko mora da vodi popis?', ['Kako se piše odluka o popisu?'])).toBe(null);
  });

  it('counts shared words over all words, and nothing against nothing is nothing', () => {
    expect(jaccard(new Set(['a', 'b', 'c']), new Set(['b', 'c', 'd']))).toBe(0.5);
    expect(jaccard(new Set(), new Set())).toBe(0);
    expect([...subjectWords('Da li da se ja?')]).toEqual(['ja']);
  });

  it('names the closest one', () => {
    const clash = clashWith('porez na platu radnika', ['porez na platu', 'porez platu radnika']);
    expect(clash?.evalQuestion).toBe('porez platu radnika');
  });
});

/*
 * The questions written into the pages by the seed. Nothing else in the
 * seed writes that field, which `fillSearchFields` is the only one to fill.
 */
describe('the ruler is not made of the thing it measures', () => {
  it('has questions on both sides to compare', () => {
    expect(EVAL_QUESTIONS.length).toBeGreaterThan(200);
    expect(Object.keys(PAGE_METADATA).length).toBeGreaterThan(100);
    expect(Array.isArray(holdout.questions)).toBe(true);
  });

  it(`has no seeded question that shares ${String(TOO_CLOSE)} of its words with a measured one`, () => {
    const clashes = Object.entries(PAGE_METADATA).flatMap(([page, words]) =>
      words.questions
        .map((question) => clashWith(question, EVAL_QUESTIONS))
        .filter((clash) => clash !== null)
        .map((clash) => `${page}: "${clash.question}" ~ "${clash.evalQuestion}"`),
    );
    expect(clashes).toEqual([]);
  });
});
