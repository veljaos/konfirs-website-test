import { describe, expect, it } from 'vitest';
import { dueInWorkingHours, momentAt } from '@/lib/time/working-days';
import {
  alertsDue,
  bandOf,
  digestDue,
  dueWords,
  endOf,
  firstWorkingDayOfWeek,
  forDigest,
  lastWorkingDayOfWeek,
  nextTime,
  withState,
  type Found,
} from '../rules';

const HOLIDAYS = new Set(['2027-02-15', '2027-02-16', '2027-01-07']);
const found = (due: Date, more: Partial<Found> = {}): Found => ({
  key: 'inquiry:1',
  kind: 'inquiry',
  what: 'Odgovorite na upit',
  due,
  href: '/admin',
  button: 'Otvorite',
  ...more,
});
const at = (day: string, time: string) => momentAt(day, time);

describe('late, today, this week', () => {
  const now = at('2027-02-10', '10:00'); // a Wednesday
  it('sorts a row by its moment, not only by its day', () => {
    expect(bandOf(at('2027-02-10', '09:59'), now)).toBe('late');
    expect(bandOf(at('2027-02-10', '10:01'), now)).toBe('today');
    expect(bandOf(endOf('2027-02-14'), now)).toBe('week');
    expect(bandOf(endOf('2027-02-15'), now)).toBe('later');
  });
  it('says it in words', () => {
    expect(dueWords(at('2027-02-10', '09:15'), now)).toBe('Kasni, rok je bio danas u 09:15');
    expect(dueWords(endOf('2027-02-09'), now)).toBe('Kasni 1 dan');
    expect(dueWords(endOf('2027-01-20'), now)).toBe('Kasni 21 dan');
    expect(dueWords(endOf('2027-01-30'), now)).toBe('Kasni 11 dana');
    expect(dueWords(endOf('2027-02-10'), now)).toBe('Danas');
    expect(dueWords(at('2027-02-11', '14:05'), now)).toBe('Sutra do 14:05');
    expect(dueWords(endOf('2027-02-17'), now)).toBe('Do 17.02.2027.');
  });
});

describe('twenty-four hours on working days', () => {
  it('steps over a weekend with a holiday behind it', () => {
    // Friday afternoon, then Saturday, Sunday and the two days of Sretenje.
    const due = dueInWorkingHours(at('2027-02-12', '15:30'), 1, HOLIDAYS);
    expect(due.getTime()).toBe(at('2027-02-17', '15:30').getTime());
  });
  it('keeps the hour when the clock moves in between', () => {
    // Friday before the last Sunday in March and before the one in October.
    for (const [friday, monday] of [
      ['2027-03-26', '2027-03-29'],
      ['2027-10-29', '2027-11-01'],
    ] as const) {
      const due = dueInWorkingHours(at(friday, '11:20'), 1, HOLIDAYS);
      expect(due.getTime()).toBe(at(monday, '11:20').getTime());
    }
  });
});

describe('the morning mail', () => {
  const ask = (now: Date) => digestDue({ now, time: '08:00', holidays: HOLIDAYS });
  it('goes at eight in Serbia, in winter and in summer', () => {
    expect(ask(new Date('2027-01-14T06:59:00Z'))).toBe(false);
    expect(ask(new Date('2027-01-14T07:00:00Z'))).toBe(true);
    expect(ask(new Date('2027-07-14T05:59:00Z'))).toBe(false);
    expect(ask(new Date('2027-07-14T06:00:00Z'))).toBe(true);
    // The Monday after the clocks go forward.
    expect(ask(new Date('2027-03-29T05:59:00Z'))).toBe(false);
    expect(ask(new Date('2027-03-29T06:00:00Z'))).toBe(true);
  });
  it('does not go on a weekend or a holiday', () => {
    expect(ask(at('2027-02-13', '09:00'))).toBe(false);
    expect(ask(at('2027-02-15', '09:00'))).toBe(false);
  });
  it('has what is late first, and not what is for later', () => {
    const now = at('2027-02-10', '08:00');
    const items = [
      found(endOf('2027-02-12'), { key: 'c' }),
      found(endOf('2027-03-12'), { key: 'd' }),
      found(endOf('2027-02-08'), { key: 'a' }),
      found(endOf('2027-02-10'), { key: 'b' }),
    ].map((one) => withState(one, undefined, now)!);
    expect(forDigest(items, now, HOLIDAYS).map((one) => one.key)).toEqual(['a', 'b', 'c']);
  });
  it('has the weekly row on the first working day of the week alone', () => {
    expect(firstWorkingDayOfWeek('2027-02-08', HOLIDAYS)).toBe(true);
    expect(firstWorkingDayOfWeek('2027-02-09', HOLIDAYS)).toBe(false);
    // Monday and Tuesday are Sretenje, so the week starts on Wednesday.
    expect(firstWorkingDayOfWeek('2027-02-15', HOLIDAYS)).toBe(false);
    expect(firstWorkingDayOfWeek('2027-02-17', HOLIDAYS)).toBe(true);
    expect(lastWorkingDayOfWeek('2027-02-13', HOLIDAYS)).toBe('2027-02-19');
  });
});

describe('what people do with a row', () => {
  const now = at('2027-02-10', '10:00');
  const late = found(endOf('2027-02-08'));
  it('says it is late once', () => {
    const item = withState(late, undefined, now)!;
    expect(alertsDue(item, now)).toEqual(['late']);
    expect(alertsDue(withState(late, { mailed: ['late'] }, now)!, now)).toEqual([]);
  });
  it('is hidden while postponed, and due on the day it comes back', () => {
    const state = { until: '2027-02-12', mailed: ['late'] };
    const hidden = withState(late, state, now)!;
    expect(hidden.postponed).toBe('2027-02-12');
    expect(alertsDue(hidden, now)).toEqual([]);
    const back = withState(late, state, at('2027-02-12', '08:00'))!;
    expect(back.postponed).toBeNull();
    expect(bandOf(back.due, at('2027-02-12', '08:00'))).toBe('today');
    // Late a second time is a second thing to say.
    expect(alertsDue(back, at('2027-02-13', '00:05'))).toEqual(['late:2027-02-12']);
  });
  it('never becomes later by being postponed to before its day', () => {
    const early = withState(found(endOf('2027-02-20')), { until: '2027-02-12' }, now)!;
    expect(early.due.getTime()).toBe(endOf('2027-02-20').getTime());
  });
  it('is gone when somebody says it is finished', () => {
    expect(withState(late, { closed: true }, now)).toBeNull();
  });
});

describe('a duty that repeats', () => {
  it('keeps its day of the month through February', () => {
    expect(nextTime('2027-01-31', 'month', 31, '2027-01-31')).toBe('2027-02-28');
    expect(nextTime('2027-02-28', 'month', 31, '2027-02-28')).toBe('2027-03-31');
    expect(nextTime('2028-02-29', 'year', 29, '2028-02-29')).toBe('2029-02-28');
  });
  it('goes past today when it was forgotten for a while', () => {
    expect(nextTime('2027-01-10', 'month', 10, '2027-04-12')).toBe('2027-05-10');
  });
  it('moves on even when it was finished early', () => {
    expect(nextTime('2027-12-15', 'month', 15, '2027-12-01')).toBe('2028-01-15');
    expect(nextTime('2027-01-10', 'once', 10, '2027-01-10')).toBeNull();
  });
});
