import { describe, expect, it } from 'vitest';
import {
  byMonth,
  forProfile,
  holidayOn,
  holidayTable,
  holidaysKnown,
  nextWorkingDay,
  occurrencesForYear,
  parseHolidays,
  parseRule,
  parseRules,
  upcoming,
  type DeadlineRule,
} from '../index';
import { buildIcal } from '../ical';

const monthly: DeadlineRule = {
  title: 'PPP-PD za prethodni mesec',
  profiles: ['employer'],
  recurrence: 'monthly',
  dayOfMonth: 15,
  formName: 'PPP-PD',
  authority: 'Poreska uprava',
};

const quarterly: DeadlineRule = {
  title: 'Akontacija poreza na dobit',
  profiles: ['doo'],
  recurrence: 'quarterly',
  dayOfMonth: 15,
};

const yearly: DeadlineRule = {
  title: 'Završni račun u APR',
  profiles: ['doo'],
  recurrence: 'yearly',
  dayOfMonth: 30,
  month: 6,
};

describe('parseRules', () => {
  it('keeps a well-formed rule and drops a broken one', () => {
    const rules = parseRules([
      { title: 'Dobra', profiles: ['doo'], recurrence: 'monthly', dayOfMonth: 5 },
      { title: '', profiles: ['doo'], recurrence: 'monthly', dayOfMonth: 5 },
      { title: 'Bez dana', profiles: ['doo'], recurrence: 'monthly' },
      { title: 'Nepoznato ponavljanje', profiles: ['doo'], recurrence: 'weekly', dayOfMonth: 5 },
    ]);
    expect(rules.map((rule) => rule.title)).toEqual(['Dobra']);
  });

  it('drops a profile it does not know', () => {
    const rules = parseRules([
      { title: 'Rok', profiles: ['doo', 'izmisljeno'], recurrence: 'monthly', dayOfMonth: 5 },
    ]);
    expect(rules[0]?.profiles).toEqual(['doo']);
  });
});

describe('nextWorkingDay', () => {
  it('moves Saturday to Monday', () => {
    // 2027-05-15 is a Saturday.
    expect(nextWorkingDay(new Date('2027-05-15T00:00:00Z')).toISOString().slice(0, 10)).toBe(
      '2027-05-17',
    );
  });

  it('moves Sunday to Monday', () => {
    expect(nextWorkingDay(new Date('2027-08-15T00:00:00Z')).toISOString().slice(0, 10)).toBe(
      '2027-08-16',
    );
  });

  it('leaves a weekday alone', () => {
    expect(nextWorkingDay(new Date('2027-01-15T00:00:00Z')).toISOString().slice(0, 10)).toBe(
      '2027-01-15',
    );
  });

  it('steps over a holiday that falls on a working day', () => {
    // 7 January 2027, Božić, is a Thursday.
    expect(nextWorkingDay(new Date('2027-01-07T00:00:00Z')).toISOString().slice(0, 10)).toBe(
      '2027-01-08',
    );
  });

  it('steps over a run of holidays and a weekend together', () => {
    // 30 April is Veliki petak, then the weekend, then 3 and 4 May.
    expect(nextWorkingDay(new Date('2027-04-30T00:00:00Z')).toISOString().slice(0, 10)).toBe(
      '2027-05-05',
    );
  });

  it('does not treat the Monday after a Saturday holiday as non-working', () => {
    // 2 January 2027 is a Saturday and is not carried over, so the 4th works.
    expect(nextWorkingDay(new Date('2027-01-02T00:00:00Z')).toISOString().slice(0, 10)).toBe(
      '2027-01-04',
    );
  });

  it('knows which years it can check and which it cannot', () => {
    expect(holidaysKnown(2027)).toBe(true);
    expect(holidaysKnown(2029)).toBe(false);
    expect(holidayOn('2027-02-15')?.name).toBe('Dan državnosti (Sretenje)');
    expect(holidayOn('2027-02-18')).toBeNull();
  });

  it('leaves a year it does not know to the weekend rule alone', () => {
    // 7 January 2029 is a Sunday: it moves, but as a weekend, not a holiday.
    expect(nextWorkingDay(new Date('2029-01-08T00:00:00Z')).toISOString().slice(0, 10)).toBe(
      '2029-01-08',
    );
  });
});

describe('occurrencesForYear', () => {
  it('gives a monthly rule twelve dates', () => {
    expect(occurrencesForYear([monthly], 2027)).toHaveLength(12);
  });

  it('gives a quarterly rule four dates, in the months a quarter ends', () => {
    const dates = occurrencesForYear([quarterly], 2027).map((entry) => entry.nominal.slice(5, 7));
    expect(dates).toEqual(['01', '04', '07', '10']);
  });

  it('gives a yearly rule one date, in its month', () => {
    const [only] = occurrencesForYear([yearly], 2027);
    expect(only?.nominal).toBe('2027-06-30');
  });

  it('marks the ones a weekend or a holiday moved', () => {
    const moved = occurrencesForYear([monthly], 2027).filter((entry) => entry.moved);
    expect(moved.map((entry) => `${entry.nominal} -> ${entry.due}`)).toEqual([
      // 15 and 16 February are Dan državnosti, so the 15th lands on the 17th.
      '2027-02-15 -> 2027-02-17',
      '2027-05-15 -> 2027-05-17',
      '2027-08-15 -> 2027-08-16',
    ]);
  });

  it('clamps a day no month is long enough for', () => {
    const rule: DeadlineRule = { ...monthly, dayOfMonth: 31 };
    const february = occurrencesForYear([rule], 2027).find((entry) =>
      entry.nominal.startsWith('2027-02'),
    );
    expect(february?.nominal).toBe('2027-02-28');
  });

  it('sorts by the date actually due', () => {
    const dates = occurrencesForYear([monthly, quarterly, yearly], 2027).map((entry) => entry.due);
    expect([...dates].sort()).toEqual(dates);
  });
});

describe('forProfile, byMonth and upcoming', () => {
  const all = occurrencesForYear([monthly, quarterly, yearly], 2027);

  it('keeps only what a profile has to file', () => {
    expect(forProfile(all, 'employer').every((entry) => entry.title.startsWith('PPP-PD'))).toBe(
      true,
    );
  });

  it('returns everything when no profile is chosen', () => {
    expect(forProfile(all, null)).toHaveLength(all.length);
  });

  it('groups by the month of the due date', () => {
    const grouped = byMonth(forProfile(all, 'employer'));
    expect(grouped.size).toBe(12);
    expect(grouped.get(5)?.[0]?.due).toBe('2027-05-17');
  });

  it('lists what is still ahead', () => {
    const next = upcoming(all, '2027-06-01', 2);
    expect(next.map((entry) => entry.due)).toEqual(['2027-06-15', '2027-06-30']);
  });
});

describe('buildIcal', () => {
  const ics = buildIcal({
    occurrences: occurrencesForYear([monthly], 2027).slice(0, 1),
    profile: 'employer',
    calendarName: 'Konfirs, rokovi za poslodavce',
    pageUrl: 'https://konfirs.com/kalendar-rokova',
    now: new Date('2026-12-07T10:00:00Z'),
  });

  it('is a calendar', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true);
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true);
  });

  it('writes an all-day event that ends the next day', () => {
    expect(ics).toContain('DTSTART;VALUE=DATE:20270115');
    expect(ics).toContain('DTEND;VALUE=DATE:20270116');
  });

  it('gives the event a uid that does not change between requests', () => {
    expect(ics).toContain('UID:20270115-ppp-pd-employer@konfirs.com');
  });

  it('escapes a comma in a summary', () => {
    const withComma = buildIcal({
      occurrences: [
        {
          ...monthly,
          title: 'Porez, doprinosi i ostalo',
          formName: null,
          nominal: '2027-01-15',
          due: '2027-01-15',
          moved: false,
        },
      ],
      profile: null,
      calendarName: 'Rokovi',
      pageUrl: 'https://konfirs.com/kalendar-rokova',
      now: new Date('2026-12-07T10:00:00Z'),
    });
    expect(withComma).toContain('SUMMARY:Porez\\, doprinosi i ostalo');
  });

  it('folds a line longer than seventy-five octets', () => {
    const long = buildIcal({
      occurrences: [
        {
          ...monthly,
          title: 'Пријава пореза и доприноса по одбитку за претходни календарски месец',
          formName: null,
          nominal: '2027-01-15',
          due: '2027-01-15',
          moved: false,
        },
      ],
      profile: null,
      calendarName: 'Рокови',
      pageUrl: 'https://konfirs.com/kalendar-rokova',
      now: new Date('2026-12-07T10:00:00Z'),
    });
    for (const line of long.split('\r\n')) {
      expect(Buffer.from(line, 'utf8').length).toBeLessThanOrEqual(75);
    }
    // Unfolding must give the text back unchanged.
    expect(long.replace(/\r\n /g, '')).toContain(
      'SUMMARY:Пријава пореза и доприноса по одбитку за претходни календарски месец',
    );
  });

  it('says whether holidays were accounted for', () => {
    expect(ics.replace(/\r\n /g, '')).toContain('Praznici su uračunati.');
  });
});

describe('the holidays an editor keeps', () => {
  it('reads rows out of the admin, whatever shape the date arrives in', () => {
    const rows = [
      { date: '2028-01-01T00:00:00.000Z', name: 'Nova godina' },
      { date: new Date('2028-01-07T00:00:00.000Z'), name: 'Božić' },
      { date: 'not a date', name: 'Ignored' },
      { date: '2028-02-15', name: '   ' },
    ];
    expect(parseHolidays(rows)).toEqual([
      { date: '2028-01-01', name: 'Nova godina' },
      { date: '2028-01-07', name: 'Božić' },
    ]);
  });

  it('reads the day a server in Belgrade really stored', () => {
    // This is what the API returns for 1, 2 and 7 January 2027 typed into
    // the admin on a server in Europe/Belgrade: midnight local is 23:00 the
    // evening before in UTC. Taking the first ten characters of that put
    // every holiday a day early, and the deadline calendar then moved
    // deadlines off days that are not holidays and onto days that are.
    const rows = [
      { date: '2026-12-31T23:00:00.000Z', name: 'Nova godina' },
      { date: '2027-01-01T23:00:00.000Z', name: 'Nova godina, drugi dan' },
      { date: '2027-01-06T23:00:00.000Z', name: 'Božić' },
      // And in summer, when Serbia is two hours ahead.
      { date: '2027-04-30T22:00:00.000Z', name: 'Praznik rada' },
    ];
    expect(parseHolidays(rows)).toEqual([
      { date: '2027-01-01', name: 'Nova godina' },
      { date: '2027-01-02', name: 'Nova godina, drugi dan' },
      { date: '2027-01-07', name: 'Božić' },
      { date: '2027-05-01', name: 'Praznik rada' },
    ]);
  });

  it('does not move a deadline onto a day that only looks like a holiday', () => {
    // 31 December 2027 is a Friday and an ordinary working day. Before the
    // fix the row for 1 January landed on it and the calendar moved a
    // deadline off it.
    const table = holidayTable(
      parseHolidays([{ date: '2026-12-31T23:00:00.000Z', name: 'Nova godina' }]),
    );
    expect(holidayOn('2026-12-31', table)).toBeNull();
    expect(holidayOn('2027-01-01', table)?.name).toBe('Nova godina');
  });

  it('moves a deadline over a holiday the admin knows and the code does not', () => {
    const table = holidayTable(parseHolidays([{ date: '2029-01-08', name: 'Izmišljen praznik' }]));
    expect(holidaysKnown(2029, table)).toBe(true);
    expect(holidayOn('2029-01-08', table)?.name).toBe('Izmišljen praznik');
    expect(nextWorkingDay(new Date('2029-01-08T00:00:00Z'), table).toISOString().slice(0, 10)).toBe(
      '2029-01-09',
    );
  });

  it('says a year is unknown when the table holds nothing for it', () => {
    const table = holidayTable(parseHolidays([{ date: '2028-01-01', name: 'Nova godina' }]));
    expect(holidaysKnown(2027, table)).toBe(false);
  });
});

describe('a rule that applied only for a while', () => {
  const base = {
    title: 'PPP-PD',
    profiles: ['doo'],
    recurrence: 'monthly',
    dayOfMonth: 15,
  };

  it('is drawn in the years it applied in, and in no other', () => {
    const rule = parseRule({ ...base, validFrom: '2027-04-01', validUntil: '2027-09-30' });
    expect(rule).not.toBeNull();
    const months = occurrencesForYear([rule!], 2027).map((entry) => entry.nominal.slice(0, 7));
    expect(months).toEqual(['2027-04', '2027-05', '2027-06', '2027-07', '2027-08', '2027-09']);
    expect(occurrencesForYear([rule!], 2026)).toEqual([]);
    expect(occurrencesForYear([rule!], 2028)).toEqual([]);
  });

  it('counts for the day it falls on, not the day it is moved to', () => {
    // 31 December 2027 is a Friday, so nothing moves it; the rule ends that
    // day and its January occurrence must not appear.
    const rule = parseRule({ ...base, dayOfMonth: 31, validUntil: '2027-12-31' })!;
    const last = occurrencesForYear([rule], 2027).at(-1);
    expect(last?.nominal).toBe('2027-12-31');
    expect(occurrencesForYear([rule], 2028)).toEqual([]);
  });

  it('with no dates written applies always, as every older row does', () => {
    const rule = parseRule(base)!;
    expect(rule.validFrom).toBeNull();
    expect(rule.validUntil).toBeNull();
    expect(occurrencesForYear([rule], 2024)).toHaveLength(12);
    expect(occurrencesForYear([rule], 2030)).toHaveLength(12);
  });

  it('reads the ISO string Payload returns for a day-only field', () => {
    // Stored as Belgrade midnight, served as the UTC instant before it.
    const rule = parseRule({ ...base, validFrom: '2026-12-31T23:00:00.000Z' })!;
    expect(rule.validFrom).toBe('2027-01-01');
    expect(occurrencesForYear([rule], 2026)).toEqual([]);
    expect(occurrencesForYear([rule], 2027)).toHaveLength(12);
  });
});
