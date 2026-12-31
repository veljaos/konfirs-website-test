import { describe, expect, it, vi } from 'vitest';
import { drawAttempt, seedFrom, seeded, shuffle } from '../draw';
import { foldAnswer, grade, judge } from '../grade';
import type { AskedQuestion, PoolQuestion } from '../draw';
import { feedbackOn } from '../feedback';

vi.mock('@/lib/payload/client', () => ({ payloadClient: vi.fn() }));
const { shown } = await import('../attempt');

const pool: PoolQuestion[] = [
  {
    id: 1,
    type: 'single',
    prompt: 'Koliko je PDV po opštoj stopi?',
    points: 2,
    options: [{ text: '10%' }, { text: '20%', correct: true }, { text: '25%' }],
  },
  {
    id: 2,
    type: 'multiple',
    prompt: 'Šta ulazi u bilans stanja?',
    points: 2,
    options: [
      { text: 'Zalihe', correct: true },
      { text: 'Prihodi' },
      { text: 'Obaveze', correct: true },
    ],
  },
  {
    id: 3,
    type: 'number',
    prompt: 'Koliko je 20% od 1000?',
    points: 1,
    answerNumber: 200,
    tolerance: 1,
  },
  {
    id: 4,
    type: 'text',
    prompt: 'Kako se zove obrazac?',
    points: 1,
    accepted: [{ text: 'PPPDV' }, { text: 'PP PDV' }],
  },
];

const goal = (id: number, critical = false) => ({ id, statement: `cilj ${String(id)}`, critical });
/** A question as it stands, with its choices in the order they were written. */
const plain = (question: PoolQuestion): AskedQuestion => ({
  ...question,
  shown: (question.options ?? question.items ?? []).map((_, at) => at),
});

describe('drawAttempt', () => {
  it('draws the whole pool when no count is set', () => {
    const drawn = drawAttempt({ pool, seed: 1 });
    expect(drawn.map((row) => row.id).sort()).toEqual([1, 2, 3, 4]);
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
    expect([...(drawn.find((row) => row.id === 1)?.shown ?? [])].sort()).toEqual([0, 1, 2]);
  });

  it('leaves a question with no options with an empty order', () => {
    expect(drawAttempt({ pool, seed: 3 }).find((row) => row.id === 3)?.shown).toEqual([]);
  });

  it('keeps every item when shuffling', () => {
    expect(shuffle([1, 2, 3, 4, 5], seeded(42)).sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('carries the whole question, so a later change in the bank is not seen', () => {
    const drawn = drawAttempt({ pool, seed: 5 });
    for (const row of drawn) expect(pool).toContainEqual(expect.objectContaining({ id: row.id }));
    expect(drawn.find((row) => row.id === 1)?.options?.[1]).toEqual({ text: '20%', correct: true });
  });

  it('spreads the questions over the objectives, the critical one first', () => {
    const many = [1, 2, 3].flatMap((one) =>
      Array.from({ length: one === 1 ? 9 : 3 }, (_, at): PoolQuestion => ({
        id: one * 100 + at,
        type: 'number',
        prompt: `${String(one)}/${String(at)}`,
        points: 1,
        answerNumber: 1,
        objective: goal(one, one === 3),
      })),
    );
    for (let seed = 0; seed < 40; seed += 1) {
      const count = (size: number) => {
        const out = new Map<number, number>();
        for (const row of drawAttempt({ pool: many, count: size, seed })) {
          const id = row.objective?.id ?? 0;
          out.set(id, (out.get(id) ?? 0) + 1);
        }
        return out;
      };
      expect([...count(6).values()]).toEqual([2, 2, 2]);
      expect(count(1).get(3)).toBe(1);
    }
  });

  it('never shows the steps in the right order already', () => {
    const steps: PoolQuestion = {
      type: 'order',
      prompt: 'Poređajte',
      points: 1,
      items: [{ text: 'a' }, { text: 'b' }],
    };
    for (let seed = 0; seed < 30; seed += 1) {
      expect(drawAttempt({ pool: [steps], seed })[0]?.shown).toEqual([1, 0]);
    }
  });
});

describe('grade', () => {
  const questions = drawAttempt({ pool, seed: 11 });
  const at = (id: number) => questions.findIndex((row) => row.id === id);
  const shownFor = (id: number, option: number) => questions[at(id)]?.shown.indexOf(option) ?? -1;
  const of = (answers: Record<string, unknown>, id: number) =>
    grade({ questions, answers, passMark: 1 }).results[at(id)];

  it('marks every type right when every answer is right', () => {
    const answers = {
      [String(at(1))]: shownFor(1, 1),
      [String(at(2))]: [shownFor(2, 0), shownFor(2, 2)],
      [String(at(3))]: 200,
      [String(at(4))]: 'pppdv',
    };
    expect(grade({ questions, answers, passMark: 70 })).toMatchObject({
      earned: 6,
      points: 6,
      percent: 100,
      passed: true,
      waiting: false,
    });
  });

  it('reads an answer through the shuffled order, not past it', () => {
    expect(of({ [String(at(1))]: 1 }, 1)?.correct).toBe(shownFor(1, 1) === 1);
  });

  it('gives nothing for a partly right multiple choice', () => {
    expect(of({ [String(at(2))]: [shownFor(2, 0)] }, 2)?.earned).toBe(0);
  });

  it('refuses a multiple choice that also picks a wrong option', () => {
    const all = [shownFor(2, 0), shownFor(2, 1), shownFor(2, 2)];
    expect(of({ [String(at(2))]: all }, 2)?.correct).toBe(false);
  });

  it('accepts a number inside the tolerance and refuses one outside it', () => {
    expect(of({ [String(at(3))]: 201 }, 3)?.correct).toBe(true);
    expect(of({ [String(at(3))]: 204 }, 3)?.correct).toBe(false);
  });

  it('reads a number the way it is written in Serbia', () => {
    const number = (answerNumber: number) =>
      plain({ type: 'number', prompt: 'x', points: 1, answerNumber, tolerance: 0 });
    for (const typed of ['2.550.000', '2550000', '2 550 000', '2.550.000,00', 2_550_000]) {
      expect(judge(number(2_550_000), typed).correct, String(typed)).toBe(true);
    }
    expect(judge(number(150_000), '150.000').correct).toBe(true);
    expect(judge(number(0.5), '0,5').correct).toBe(true);
    expect(judge(number(5), 'pet')).toEqual({ correct: false, answered: true });
  });

  it('ignores case, accents, script and extra spaces in a text answer', () => {
    expect(foldAnswer('  PP  PDV ')).toBe('pp pdv');
    expect(foldAnswer('Биланс стања')).toBe(foldAnswer('bilans stanja'));
    expect(of({ [String(at(4))]: 'pp  pdv' }, 4)?.correct).toBe(true);
  });

  it('wants the steps in their order, and every one of them', () => {
    const order = plain({
      type: 'order',
      prompt: 'x',
      points: 1,
      items: [{ text: 'a' }, { text: 'b' }, { text: 'c' }],
    });
    order.shown = [2, 0, 1];
    expect(judge(order, [1, 2, 0]).correct).toBe(true);
    expect(judge(order, [0, 1, 2]).correct).toBe(false);
    expect(judge(order, [1, 2])).toEqual({ correct: false, answered: true });
  });

  it('matches through the mixed right-hand sides', () => {
    const pairs = plain({
      type: 'classify',
      prompt: 'x',
      points: 1,
      pairs: [
        { left: 'a', right: 'levo' },
        { left: 'b', right: 'desno' },
        { left: 'c', right: 'levo' },
      ],
    });
    pairs.shown = [1, 0];
    expect(judge(pairs, [1, 0, 1]).correct).toBe(true);
    expect(judge(pairs, [1, 0, 0]).correct).toBe(false);
    expect(judge(pairs, [1, 0, null])).toEqual({ correct: false, answered: true });
    expect(judge(pairs, [null, null, null]).answered).toBe(false);
  });

  it('treats a missing answer as wrong and not as an error', () => {
    const result = grade({ questions, answers: {}, passMark: 70 });
    expect(result).toMatchObject({ earned: 0, percent: 0, passed: false });
    expect(result.results.every((row) => !row.answered)).toBe(true);
  });

  it('does not pass a test whose questions are worth nothing', () => {
    const empty = [plain({ type: 'text', prompt: 'x', points: 0, accepted: [] })];
    expect(grade({ questions: empty, answers: {}, passMark: 0 }).passed).toBe(false);
  });

  it('counts the pass mark as the training wrote it', () => {
    const answers = {
      [String(at(1))]: shownFor(1, 1),
      [String(at(2))]: [shownFor(2, 0), shownFor(2, 2)],
    };
    expect(grade({ questions, answers, passMark: 66 })).toMatchObject({
      percent: 67,
      passed: true,
    });
    expect(grade({ questions, answers, passMark: 70 }).passed).toBe(false);
  });

  it('fails a critical objective however good the rest is', () => {
    const about = (id: number, critical: boolean): AskedQuestion =>
      plain({
        type: 'number',
        prompt: `${String(id)}`,
        points: 1,
        answerNumber: 1,
        objective: goal(id, critical),
      });
    const nine = Array.from({ length: 9 }, () => about(1, false));
    const answers = Object.fromEntries(nine.map((_, position) => [String(position), 1]));
    const loose = grade({ questions: [...nine, about(2, false)], answers, passMark: 80 });
    expect(loose.passed).toBe(true);
    const strict = grade({ questions: [...nine, about(2, true)], answers, passMark: 80 });
    expect(strict).toMatchObject({ percent: 90, passed: false });
    expect(strict.byObjective).toMatchObject([
      { id: 1, percent: 100, passed: true },
      { id: 2, percent: 0, passed: false },
    ]);
  });

  it('waits for a person where an answer was written freely', () => {
    const free = [plain({ type: 'free', prompt: 'Obrazložite.', points: 4 })];
    const answers = { '0': 'Zato što je posao obavljen.' };
    expect(grade({ questions: free, answers, passMark: 70 })).toMatchObject({
      waiting: true,
      passed: false,
    });
    expect(grade({ questions: free, answers, passMark: 70, given: { '0': 3 } })).toMatchObject({
      waiting: false,
      percent: 75,
      passed: true,
    });
    // Nothing written is nothing to read.
    expect(grade({ questions: free, answers: {}, passMark: 70 }).waiting).toBe(false);
  });
});

describe('what the browser is sent', () => {
  const secret: PoolQuestion = {
    type: 'single',
    prompt: 'Šta je tačno?',
    points: 1,
    explanation: 'TAJNO-REŠENJE',
    options: [
      { text: 'prvo', correct: true, feedback: 'TAJNO-PRVO' },
      { text: 'drugo', feedback: 'TAJNO-DRUGO' },
    ],
  };

  it('has no answer and no explanation in it, for any kind of question', () => {
    const kinds: PoolQuestion[] = [
      secret,
      { ...secret, type: 'number', options: [], answerNumber: 123456 },
      { ...secret, type: 'text', options: [], accepted: [{ text: 'TAJNO' }] },
      { ...secret, type: 'free', options: [] },
    ];
    for (const question of kinds) {
      const sent = JSON.stringify(shown(drawAttempt({ pool: [question], seed: 2 })[0]!, 0));
      expect(sent).not.toMatch(/TAJNO|123456|correct/);
    }
  });

  it('is told why, once an answer is given', () => {
    const asked = plain(secret);
    expect(JSON.stringify(feedbackOn(asked, 1))).toContain('TAJNO-DRUGO');
    expect(JSON.stringify(feedbackOn(asked, 0))).toContain('TAJNO-PRVO');
  });
});
