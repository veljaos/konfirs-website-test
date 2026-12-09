import { describe, expect, it } from 'vitest';
import { drawAttempt, seedFrom, seeded, shuffle } from '../draw';
import { foldAnswer, grade } from '../grade';
import type { PoolQuestion } from '../draw';

const pool: PoolQuestion[] = [
  {
    type: 'single',
    prompt: 'Koliko je PDV po opštoj stopi?',
    points: 2,
    options: [{ text: '10%' }, { text: '20%', correct: true }, { text: '25%' }],
  },
  {
    type: 'multiple',
    prompt: 'Šta ulazi u bilans stanja?',
    points: 2,
    options: [
      { text: 'Zalihe', correct: true },
      { text: 'Prihodi' },
      { text: 'Obaveze', correct: true },
    ],
  },
  { type: 'number', prompt: 'Koliko je 20% od 1000?', points: 1, answerNumber: 200, tolerance: 1 },
  {
    type: 'text',
    prompt: 'Kako se zove obrazac?',
    points: 1,
    accepted: [{ text: 'PPPDV' }, { text: 'PP PDV' }],
  },
];

describe('drawAttempt', () => {
  it('draws the whole pool when no count is set', () => {
    const drawn = drawAttempt({ pool, seed: 1 });
    expect(drawn).toHaveLength(4);
    expect(drawn.map((row) => row.index).sort()).toEqual([0, 1, 2, 3]);
  });

  it('draws exactly as many as asked, and never more than there are', () => {
    expect(drawAttempt({ pool, count: 2, seed: 7 })).toHaveLength(2);
    expect(drawAttempt({ pool, count: 40, seed: 7 })).toHaveLength(4);
  });

  it('is repeatable from its seed, so a reloaded page is the same test', () => {
    const first = drawAttempt({ pool, count: 3, seed: seedFrom('attempt-19') });
    expect(drawAttempt({ pool, count: 3, seed: seedFrom('attempt-19') })).toEqual(first);
  });

  it('gives two attempts different draws', () => {
    const one = drawAttempt({ pool, count: 3, seed: seedFrom('attempt-1') });
    const two = drawAttempt({ pool, count: 3, seed: seedFrom('attempt-2') });
    expect(JSON.stringify(two)).not.toBe(JSON.stringify(one));
  });

  it('shuffles each question’s options too', () => {
    const drawn = drawAttempt({ pool, seed: 3 });
    expect([...(drawn.find((row) => row.index === 0)?.options ?? [])].sort()).toEqual([0, 1, 2]);
  });

  it('leaves a question with no options with an empty order', () => {
    expect(drawAttempt({ pool, seed: 3 }).find((row) => row.index === 2)?.options).toEqual([]);
  });

  it('keeps every item when shuffling', () => {
    expect(shuffle([1, 2, 3, 4, 5], seeded(42)).sort()).toEqual([1, 2, 3, 4, 5]);
  });
});

describe('grade', () => {
  const drawn = drawAttempt({ pool, seed: 11 });
  const at = (index: number) => drawn.findIndex((row) => row.index === index);
  const shownFor = (index: number, poolPosition: number) =>
    drawn[at(index)]?.options.indexOf(poolPosition) ?? -1;

  it('marks every type right when every answer is right', () => {
    const answers = {
      [String(at(0))]: shownFor(0, 1),
      [String(at(1))]: [shownFor(1, 0), shownFor(1, 2)],
      [String(at(2))]: 200,
      [String(at(3))]: 'pppdv',
    };
    const result = grade({ pool, drawn, answers, passMark: 70 });
    expect(result.earned).toBe(6);
    expect(result.points).toBe(6);
    expect(result.percent).toBe(100);
    expect(result.passed).toBe(true);
  });

  it('reads an answer through the shuffled order, not past it', () => {
    const result = grade({ pool, drawn, answers: { [String(at(0))]: 1 }, passMark: 1 });
    expect(result.results.find((row) => row.index === 0)?.correct).toBe(shownFor(0, 1) === 1);
  });

  it('gives nothing for a partly right multiple choice', () => {
    const answers = { [String(at(1))]: [shownFor(1, 0)] };
    expect(
      grade({ pool, drawn, answers, passMark: 70 }).results.find((r) => r.index === 1)?.earned,
    ).toBe(0);
  });

  it('refuses a multiple choice that also picks a wrong option', () => {
    const answers = { [String(at(1))]: [shownFor(1, 0), shownFor(1, 1), shownFor(1, 2)] };
    expect(
      grade({ pool, drawn, answers, passMark: 70 }).results.find((r) => r.index === 1)?.correct,
    ).toBe(false);
  });

  it('accepts a number inside the tolerance and refuses one outside it', () => {
    expect(
      grade({ pool, drawn, answers: { [String(at(2))]: 201 }, passMark: 1 }).results.find(
        (row) => row.index === 2,
      )?.correct,
    ).toBe(true);
    expect(
      grade({ pool, drawn, answers: { [String(at(2))]: 204 }, passMark: 1 }).results.find(
        (row) => row.index === 2,
      )?.correct,
    ).toBe(false);
  });

  it('ignores case, accents and extra spaces in a text answer', () => {
    expect(foldAnswer('  PP  PDV ')).toBe('pp pdv');
    expect(
      grade({ pool, drawn, answers: { [String(at(3))]: 'pp  pdv' }, passMark: 1 }).results.find(
        (row) => row.index === 3,
      )?.correct,
    ).toBe(true);
  });

  it('treats a missing answer as wrong and not as an error', () => {
    const result = grade({ pool, drawn, answers: {}, passMark: 70 });
    expect(result.earned).toBe(0);
    expect(result.percent).toBe(0);
    expect(result.passed).toBe(false);
    expect(result.results.every((row) => !row.answered)).toBe(true);
  });

  it('does not pass a test whose questions are worth nothing', () => {
    const empty: PoolQuestion[] = [{ type: 'text', prompt: 'x', points: 0, accepted: [] }];
    const drawnEmpty = drawAttempt({ pool: empty, seed: 1 });
    expect(grade({ pool: empty, drawn: drawnEmpty, answers: {}, passMark: 0 }).passed).toBe(false);
  });

  it('counts the pass mark as the training wrote it', () => {
    const answers = {
      [String(at(0))]: shownFor(0, 1),
      [String(at(1))]: [shownFor(1, 0), shownFor(1, 2)],
    };
    const result = grade({ pool, drawn, answers, passMark: 66 });
    expect(result.percent).toBe(67);
    expect(result.passed).toBe(true);
    expect(grade({ pool, drawn, answers, passMark: 70 }).passed).toBe(false);
  });
});
