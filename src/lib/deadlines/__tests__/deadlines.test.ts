import { describe, expect, it } from 'vitest';
import {
  byMonth,
  forProfile,
  nextWorkingDay,
  occurrencesForYear,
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

  it('marks the ones a weekend moved', () => {
    const moved = occurrencesForYear([monthly], 2027).filter((entry) => entry.moved);
    expect(moved.map((entry) => `${entry.nominal} -> ${entry.due}`)).toEqual([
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

  it('says that holidays are not accounted for', () => {
    expect(ics.replace(/\r\n /g, '')).toContain('Praznici nisu uračunati.');
  });
});
