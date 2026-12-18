import { describe, expect, it } from 'vitest';
import {
  completion,
  progressPercent,
  unlocked,
  VIDEO_DONE_RATIO,
  watchedRatio,
} from '../completion';
import { countSeats, cohortHasRoom, hasFreeSeat } from '../seats';
import { coursePrice, orderable } from '../pricing';

const state = {
  lessonsTotal: 4,
  lessonsDone: 4,
  bestScore: 80,
  sessionsTotal: 1,
  sessionsAttended: 1,
};

describe('completion', () => {
  it('finishes a lessons-only training when every lesson is done', () => {
    expect(completion({ rule: 'lessons' }, state).finished).toBe(true);
    expect(completion({ rule: 'lessons' }, { ...state, lessonsDone: 3 })).toEqual({
      finished: false,
      missing: ['lessons'],
    });
  });

  it('does not finish a training that has no lessons written yet', () => {
    const empty = { ...state, lessonsTotal: 0, lessonsDone: 0 };
    expect(completion({ rule: 'lessons' }, empty).finished).toBe(false);
  });

  it('reads the minimum score from the training, not from a default', () => {
    expect(completion({ rule: 'test', minScore: 90 }, state).finished).toBe(false);
    expect(completion({ rule: 'test', minScore: 80 }, state).finished).toBe(true);
    expect(completion({ rule: 'test' }, { ...state, bestScore: 69 }).finished).toBe(false);
  });

  it('treats an attempt with no accepted score as not passed', () => {
    expect(completion({ rule: 'test', minScore: 50 }, { ...state, bestScore: null })).toEqual({
      finished: false,
      missing: ['test'],
    });
  });

  it('needs attendance at every session when the rule says so', () => {
    expect(completion({ rule: 'attendance' }, state).finished).toBe(true);
    expect(completion({ rule: 'attendance' }, { ...state, sessionsAttended: 0 }).missing).toEqual([
      'attendance',
    ]);
  });

  it('requires every switched-on part of a combination', () => {
    const rule = {
      rule: 'combination' as const,
      needsLessons: true,
      needsTest: true,
      needsAttendance: true,
      minScore: 70,
    };
    expect(completion(rule, state).finished).toBe(true);
    expect(completion(rule, { ...state, lessonsDone: 1, bestScore: 10 }).missing).toEqual([
      'lessons',
      'test',
    ]);
  });

  it('ignores a part of a combination that is switched off', () => {
    const rule = {
      rule: 'combination' as const,
      needsLessons: false,
      needsTest: true,
      needsAttendance: false,
      minScore: 70,
    };
    expect(completion(rule, { ...state, lessonsDone: 0 }).finished).toBe(true);
  });

  it('finishes nothing when a combination requires nothing', () => {
    const verdict = completion(
      { rule: 'combination', needsLessons: false, needsTest: false, needsAttendance: false },
      state,
    );
    expect(verdict.finished).toBe(false);
  });
});

describe('progress', () => {
  it('is a whole per cent and never leaves the range', () => {
    expect(progressPercent({ lessonsTotal: 3, lessonsDone: 1 })).toBe(33);
    expect(progressPercent({ lessonsTotal: 0, lessonsDone: 0 })).toBe(0);
    expect(progressPercent({ lessonsTotal: 2, lessonsDone: 5 })).toBe(100);
  });
});

describe('unlocked', () => {
  const lessonIds = ['a', 'b', 'c'];

  it('opens everything when lessons may be read in any order', () => {
    expect(unlocked({ sequential: false, index: 2, doneIds: new Set(), lessonIds })).toBe(true);
  });

  it('opens the first lesson and then one at a time', () => {
    expect(unlocked({ sequential: true, index: 0, doneIds: new Set(), lessonIds })).toBe(true);
    expect(unlocked({ sequential: true, index: 1, doneIds: new Set(), lessonIds })).toBe(false);
    expect(unlocked({ sequential: true, index: 1, doneIds: new Set(['a']), lessonIds })).toBe(true);
    expect(unlocked({ sequential: true, index: 2, doneIds: new Set(['a']), lessonIds })).toBe(
      false,
    );
  });
});

describe('watchedRatio', () => {
  it('counts the seconds played, so the ninety per cent rule means something', () => {
    expect(watchedRatio(90, 100)).toBe(0.9);
    expect(watchedRatio(90, 100) >= VIDEO_DONE_RATIO).toBe(true);
    expect(watchedRatio(2, 100) >= VIDEO_DONE_RATIO).toBe(false);
  });

  it('never goes above one, and answers zero for a video of unknown length', () => {
    expect(watchedRatio(400, 100)).toBe(1);
    expect(watchedRatio(10, 0)).toBe(0);
  });
});

describe('seats', () => {
  it('counts what was bought from the rows themselves', () => {
    const rows = [
      { status: 'accepted' as const },
      { status: 'invited' as const },
      { status: 'free' as const },
      { status: 'free' as const },
      { status: 'revoked' as const },
    ];
    expect(countSeats(rows)).toEqual({ bought: 4, free: 2, invited: 1, taken: 1 });
    expect(hasFreeSeat(rows)).toBe(true);
    expect(hasFreeSeat([{ status: 'accepted' }])).toBe(false);
  });

  it('lets a cohort with no limit always take one more', () => {
    expect(cohortHasRoom(null, 900)).toBe(true);
    expect(cohortHasRoom(10, 9)).toBe(true);
    expect(cohortHasRoom(10, 10)).toBe(false);
  });
});

describe('coursePrice', () => {
  it('adds VAT as its own line, only when Konfirs is registered for it', () => {
    expect(coursePrice({ priceNet: 10_000, seats: 3, vatRegistered: true })).toEqual({
      unit: 10_000,
      seats: 3,
      net: 30_000,
      vat: { rate: 0.2, amount: 6000 },
      total: 36_000,
    });
    expect(coursePrice({ priceNet: 10_000, seats: 1, vatRegistered: false }).total).toBe(10_000);
  });

  it('gives the rate as a fraction, which the screen turns into per cent', () => {
    // For one round the summary printed the fraction straight into
    // "PDV {rate} %", so a buyer read "PDV 0.2 %", and the checkout form
    // divided by a hundred on top of it, so the figure on the button was a
    // hundredth of the real VAT.
    const price = coursePrice({ priceNet: 18_000, seats: 1, vatRegistered: true });
    expect(price.vat).toEqual({ rate: 0.2, amount: 3600 });
    expect(Math.round((price.vat?.rate ?? 0) * 100)).toBe(20);
    expect(price.total).toBe(21_600);
  });

  it('never takes fewer than one seat, nor a negative price', () => {
    expect(coursePrice({ priceNet: -5, seats: 0, vatRegistered: false })).toMatchObject({
      seats: 1,
      net: 0,
    });
  });

  it('refuses to make a paid training with no price orderable', () => {
    expect(orderable({ pricing: 'free' })).toBe(true);
    expect(orderable({ pricing: 'paid', priceNet: null })).toBe(false);
    expect(orderable({ pricing: 'paid', priceNet: 0 })).toBe(false);
    expect(orderable({ pricing: 'paid', priceNet: 1 })).toBe(true);
  });
});
