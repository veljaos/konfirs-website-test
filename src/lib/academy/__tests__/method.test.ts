import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { Programme, ProgrammeLesson } from '../data';
import type { TrainingReport } from '../report';
import type { PoolQuestion } from '../exam/draw';
import type { AttemptRow } from '../exam/attempt';

vi.mock('@/lib/payload/client', () => ({ payloadClient: vi.fn() }));
const { firstStart } = await import('../data');
const { forLearner, inEdition, lessonAsOf, requiredLessons } = await import('../edition');
const { knownObjectives, mixWithEarlier } = await import('../flow');
const { daysOf, enrolmentToStop, stopToken } = await import('../follow-up');
const { median, objectiveLines, questionLines, reportCsv } = await import('../report');
const { resultsOfOrder } = await import('../seat-results');
const { writtenOut } = await import('../../../../scripts/migrate/round-thirteen-academy');

const lesson = (id: string, extra: Partial<ProgrammeLesson> = {}) =>
  ({ id, title: id, slug: id, objectiveId: null, ...extra }) as unknown as ProgrammeLesson;

const plan = (...lessons: ProgrammeLesson[]) =>
  ({ modules: [{ id: '1', title: 'Deo', lessons }], lessons }) as unknown as Programme;

describe('the edition somebody is reading', () => {
  const started = '2027-03-01T10:00:00.000Z';

  it('has no lesson that was added after they began', () => {
    expect(inEdition({ firstPublishedAt: '2027-02-01T00:00:00.000Z' } as never, started)).toBe(
      true,
    );
    expect(inEdition({ firstPublishedAt: '2027-04-01T00:00:00.000Z' } as never, started)).toBe(
      false,
    );
  });

  it('has it when it was added for everybody', () => {
    const added = {
      firstPublishedAt: '2027-04-01T00:00:00.000Z',
      forEveryoneFrom: '2027-04-01T00:00:00.000Z',
    };
    expect(inEdition(added as never, started)).toBe(true);
  });

  it('does not ask for what the first check showed as known', () => {
    const mine = forLearner(plan(lesson('1'), lesson('2')), { optionalLessons: [{ id: 2 }] });
    expect(mine.lessons.map((one) => one.optional)).toEqual([false, true]);
    expect(requiredLessons(mine)).toEqual(['1']);
  });

  it('looks for the wording of that day, and for a law correction over it', async () => {
    const findVersions = vi.fn(async (_query: unknown) => ({
      docs: [{ version: { title: 'Kako je bilo' } }],
    }));
    const payload = { findVersions } as never;
    const now = { id: 7, slug: 'x', title: 'Novo', updatedAt: '2027-05-01T00:00:00.000Z' };

    expect(await lessonAsOf(payload, now as never, started, 'sr')).toMatchObject({
      id: 7,
      slug: 'x',
      title: 'Kako je bilo',
    });
    expect(JSON.stringify(findVersions.mock.calls[0])).toContain('less_than_equal');

    const law = '2027-04-15T00:00:00.000Z';
    await lessonAsOf(payload, { ...now, forEveryoneFrom: law } as never, started, 'sr');
    expect(JSON.stringify(findVersions.mock.calls[1])).toContain(law);

    findVersions.mockClear();
    const untouched = { ...now, updatedAt: '2027-02-01T00:00:00.000Z' };
    expect(await lessonAsOf(payload, untouched as never, started, 'sr')).toBe(untouched);
    expect(findVersions).not.toHaveBeenCalled();
  });
});

describe('the check after a part', () => {
  const pool = (from: number, many: number): PoolQuestion[] =>
    Array.from({ length: many }, (_, at) => ({
      id: from + at,
      type: 'number',
      prompt: String(from + at),
      points: 1,
      answerNumber: 1,
    }));

  it('brings back at least a third from before', () => {
    for (const count of [3, 5, 6, 8]) {
      const mixed = mixWithEarlier({ own: pool(100, 20), earlier: pool(1, 20), count, seed: 4 });
      const old = mixed.filter((one) => Number(one.id) < 100).length;
      expect(mixed).toHaveLength(count);
      expect(old / count).toBeGreaterThanOrEqual(1 / 3);
    }
  });

  it('is all its own after the first part, and fills up when it is short', () => {
    expect(mixWithEarlier({ own: pool(100, 9), earlier: [], count: 6, seed: 1 })).toHaveLength(6);
    const short = mixWithEarlier({ own: pool(100, 1), earlier: pool(1, 9), count: 6, seed: 1 });
    expect(short.filter((one) => Number(one.id) >= 100)).toHaveLength(1);
    expect(short).toHaveLength(6);
  });

  it('calls something known only when all of it was right', () => {
    const row = (id: number, earned: number, points: number) => ({ id, earned, points }) as never;
    expect(knownObjectives([row(1, 2, 2), row(2, 1, 2), row(3, 0, 0)])).toEqual([1]);
  });
});

describe('the questions after a training', () => {
  beforeAll(() => {
    vi.stubEnv('PAYLOAD_SECRET', 'x'.repeat(40));
  });

  it('go out on days 2, 7 and 30, or as the training says', () => {
    expect(daysOf({})).toEqual([2, 7, 30]);
    expect(daysOf({ followUpDays: [{ day: 14 }, { day: 3 }, { day: 14 }, { day: 0 }] })).toEqual([
      3, 14,
    ]);
    expect(daysOf({ followUpDays: [] })).toEqual([]);
  });

  it('are stopped only by a link we wrote', () => {
    const token = stopToken(42);
    expect(enrolmentToStop(token)).toBe(42);
    expect(enrolmentToStop(token.replace('42.', '43.'))).toBeNull();
    expect(enrolmentToStop('42')).toBeNull();
    expect(enrolmentToStop('')).toBeNull();
  });
});

describe('when the first trainings begin', () => {
  const cohort = (startsOn: string | null) => ({ format: 'cohort', startsOn });

  it('is the first date in the database', () => {
    const rows = [cohort('2027-03-10T12:00:00.000Z'), cohort('2027-02-20T12:00:00.000Z')];
    expect(firstStart(rows, '2027-02-01')).toBe('2027-02-20');
  });

  it('is said by nobody when there is no date, or something runs already', () => {
    expect(firstStart([], '2027-02-01')).toBeNull();
    expect(firstStart([cohort(null)], '2027-02-01')).toBeNull();
    expect(firstStart([cohort('2027-01-20T12:00:00.000Z')], '2027-02-01')).toBeNull();
    expect(firstStart([{ format: 'self-paced' }], '2027-02-01')).toBeNull();
  });
});

describe('the report about a training', () => {
  const attempt = (answers: Record<string, unknown>, percent = 0): AttemptRow =>
    ({
      id: 1,
      passMark: 80,
      answers,
      asked: [
        { id: 4, type: 'number', prompt: 'Prvo', points: 1, answerNumber: 1, shown: [] },
        { id: 5, type: 'number', prompt: 'Drugo', points: 1, answerNumber: 1, shown: [] },
      ],
      byObjective: [
        { id: 1, statement: 'c', critical: false, points: 1, earned: 1, percent, passed: true },
      ],
    }) as unknown as AttemptRow;

  it('counts in medians', () => {
    expect(median([])).toBeNull();
    expect(median([90, 10, 20])).toBe(20);
    expect(median([10, 20, 30, 100])).toBe(25);
  });

  it('knows how many got each question right', () => {
    expect(questionLines([attempt({ '0': 1 }), attempt({ '0': 1, '1': 1 })])).toEqual([
      { key: '4', prompt: 'Prvo', right: 100, people: 2 },
      { key: '5', prompt: 'Drugo', right: 50, people: 2 },
    ]);
  });

  it('measures progress only on people who did both', () => {
    const [line] = objectiveLines(
      [{ id: 1, statement: 'c' }],
      [
        { before: attempt({}, 20), after: attempt({}, 80), month: null },
        { before: null, after: attempt({}, 100), month: attempt({}, 60) },
      ],
    );
    expect(line).toMatchObject({
      before: { value: 20, people: 1 },
      after: { value: 90, people: 2 },
      gain: { value: 60, people: 1 },
      month: { value: 60, people: 1 },
    });
  });

  it('writes a file no spreadsheet will run', () => {
    const none = { value: null, people: 0 };
    const csv = reportCsv({
      title: '=HYPERLINK("x")',
      enrolled: 2,
      started: 1,
      completed: 0,
      lessons: [],
      exam: none,
      examFirst: none,
      month: none,
      objectives: [],
      hardest: [],
      tooEasy: [],
      surveys: { said: [] },
    } as unknown as TrainingReport);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
    expect(csv.startsWith('\uFEFF')).toBe(true);
  });
});

describe('what a company is told', () => {
  it('is whether somebody finished and how well, and nothing before that', async () => {
    const answers: Record<string, unknown[]> = {
      enrolments: [
        { id: 1, user: 10, status: 'completed' },
        { id: 2, user: 11, status: 'active' },
        { id: 3, user: 12, status: 'completed' },
      ],
      testAttempts: [
        { enrolment: 1, score: 85 },
        { enrolment: 1, score: 95 },
        { enrolment: 2, score: 90 },
      ],
    };
    const payload = {
      find: async ({ collection }: { collection: string }) => ({ docs: answers[collection] ?? [] }),
    };
    const result = await resultsOfOrder(payload as never, 5);
    expect(result.get(10)).toEqual({ finished: true, score: 95 });
    expect(result.get(11)).toEqual({ finished: false, score: null });
    expect(result.get(12)).toEqual({ finished: true, score: null });
  });
});

describe('an attempt from before the bank', () => {
  const questions = [
    {
      type: 'single',
      prompt: 'Prvo',
      points: 2,
      options: [{ text: 'a', correct: true }, { text: 'b' }],
    },
    { type: 'number', prompt: 'Drugo', points: 1, answerNumber: 7 },
  ];
  const id = (prompt: string) => (prompt === 'Prvo' ? 31 : null);

  it('gets the questions it was asked, in the order they were shown', () => {
    const drawn = [
      { index: 1, options: [] },
      { index: 0, options: [1, 0] },
    ];
    const { asked, whole } = writtenOut(drawn, questions, id);
    expect(whole).toBe(true);
    expect(asked).toMatchObject([
      { id: null, prompt: 'Drugo', answerNumber: 7, shown: [] },
      { id: 31, prompt: 'Prvo', points: 2, shown: [1, 0] },
    ]);
  });

  it('says so when the test no longer fits what was drawn', () => {
    expect(writtenOut([{ index: 0, options: [2, 1, 0] }], questions, id).whole).toBe(false);
    expect(writtenOut([{ index: 9, options: [] }], questions, id)).toEqual({
      asked: [],
      whole: false,
    });
  });
});
