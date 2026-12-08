import { describe, expect, it } from 'vitest';

import {
  filterList,
  isoMoment,
  MAX_SPAN_DAYS,
  parseFeedQuery,
  toCsv,
  toJson,
  toXml,
  type Feed,
  type FeedQuery,
} from '../feed';
import type { StoredList } from '../store';

const TODAY = '2026-12-08';

function parse(search: string): FeedQuery {
  const result = parseFeedQuery(new URLSearchParams(search), TODAY);
  if (!result.ok) throw new Error(`expected a query, got: ${result.error}`);
  return result.query;
}

function error(search: string): string {
  const result = parseFeedQuery(new URLSearchParams(search), TODAY);
  if (result.ok) throw new Error('expected an error');
  return result.error;
}

const LIST: StoredList = {
  listType: 1,
  number: 237,
  date: '2026-12-08',
  fetchedAt: '2026-12-08T07:05:00.000Z',
  rates: [
    { currency: 'EUR', unit: 1, buying: '116.900000', middle: '117.234500', selling: '117.570000' },
    { currency: 'JPY', unit: 100, buying: null, middle: '70.120000', selling: null },
  ],
};

const FEED: Feed = { requested: null, lists: [LIST] };

describe('parseFeedQuery', () => {
  it('asks for nothing and gets today, every currency, the official list', () => {
    const query = parse('');
    expect(query.date).toBeNull();
    expect(query.from).toBeNull();
    expect(query.currencies).toEqual([]);
    expect(query.listType).toBe(1);
    expect(query.header).toBe(true);
  });

  it('takes the Serbian and the English spelling of every parameter', () => {
    expect(parse('datum=2026-11-30').date).toBe('2026-11-30');
    expect(parse('date=2026-11-30').date).toBe('2026-11-30');
    expect(parse('valuta=eur,usd').currencies).toEqual(['EUR', 'USD']);
    expect(parse('currency=EUR USD').currencies).toEqual(['EUR', 'USD']);
  });

  it('reads today by name, in both languages', () => {
    expect(parse('datum=danas').date).toBe(TODAY);
    expect(parse('date=today').date).toBe(TODAY);
  });

  it('closes an open span at today', () => {
    const query = parse('od=2026-12-01');
    expect(query.from).toBe('2026-12-01');
    expect(query.to).toBe(TODAY);
  });

  it('refuses a date that is not a date', () => {
    expect(error('datum=1.12.2026.')).toContain('YYYY-MM-DD');
    expect(error('datum=2026-02-30')).toContain('ne postoji');
  });

  it('refuses a span that runs backwards, or too far', () => {
    expect(error('od=2026-12-08&do=2026-12-01')).toContain('posle');
    expect(error('od=2020-01-01&do=2026-12-08')).toContain(String(MAX_SPAN_DAYS));
  });

  it('refuses one day and a span in the same request', () => {
    expect(error('datum=2026-12-01&od=2026-11-01')).toContain('ne oboje');
  });

  it('refuses something that is not a currency code', () => {
    expect(error('valuta=euro')).toContain('tri slova');
  });

  it('switches the separator by itself when the decimal mark is a comma', () => {
    expect(parse('decimala=,').separator).toBe(';');
    expect(parse('').separator).toBe(',');
  });

  it('refuses a separator that is also the decimal mark', () => {
    expect(error('decimala=,&razdvojnik=,')).toContain('ne mogu biti isti');
  });

  it('names a separator rather than sending the character', () => {
    expect(parse('razdvojnik=tab').separator).toBe('\t');
  });
});

describe('filterList', () => {
  it('keeps every currency when none was asked for', () => {
    expect(filterList(LIST, []).rates).toHaveLength(2);
  });

  it('keeps only the currencies asked for', () => {
    expect(filterList(LIST, ['EUR']).rates.map((rate) => rate.currency)).toEqual(['EUR']);
  });
});

describe('toJson', () => {
  it('repeats a single list at the top level, so rates[0] always works', () => {
    const body = JSON.parse(toJson(FEED, parse(''))) as Record<string, unknown>;
    expect(body.date).toBe('2026-12-08');
    expect(body.base).toBe('RSD');
    expect((body.rates as unknown[]).length).toBe(2);
    expect((body.lists as unknown[]).length).toBe(1);
  });

  it('has lists and no top-level rates for a span', () => {
    const span: Feed = { requested: '2026-12-01', lists: [LIST, { ...LIST, date: '2026-12-09' }] };
    const body = JSON.parse(toJson(span, parse('od=2026-12-01'))) as Record<string, unknown>;
    expect(body.rates).toBeUndefined();
    expect((body.lists as unknown[]).length).toBe(2);
  });
});

describe('toXml', () => {
  it('writes one element per rate, with the list around it', () => {
    const xml = toXml(FEED, parse(''));
    expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>')).toBe(true);
    expect(xml).toContain('<list date="2026-12-08" number="237"');
    expect(xml).toContain('<rate currency="EUR" unit="1" buying="116.900000"');
    // A missing buying rate is left out rather than written as an empty string.
    expect(xml).toContain('<rate currency="JPY" unit="100" middle="70.120000"/>');
  });
});

describe('toCsv', () => {
  it('writes a header, CRLF endings and empty cells for a missing rate', () => {
    const csv = toCsv(FEED, parse(''));
    const lines = csv.split('\r\n');
    expect(lines[0]).toBe('date,currency,unit,buying,middle,selling');
    expect(lines[1]).toBe('2026-12-08,EUR,1,116.900000,117.234500,117.570000');
    expect(lines[2]).toBe('2026-12-08,JPY,100,,70.120000,');
  });

  it('drops the header when asked', () => {
    expect(toCsv(FEED, parse('zaglavlje=0')).startsWith('date,')).toBe(false);
  });

  it('writes Serbian decimals with a semicolon between the columns', () => {
    const csv = toCsv(FEED, parse('decimala=,'));
    expect(csv.split('\r\n')[1]).toBe('2026-12-08;EUR;1;116,900000;117,234500;117,570000');
  });

  it('adds a BOM only when asked, because a BOM breaks a plain parser', () => {
    expect(toCsv(FEED, parse('bom=1')).charCodeAt(0)).toBe(0xfeff);
    expect(toCsv(FEED, parse('')).charCodeAt(0)).not.toBe(0xfeff);
  });
});

describe('isoMoment', () => {
  it('turns what Postgres writes into something every parser reads', () => {
    expect(isoMoment('2026-12-08 21:28:32.579791+00')).toBe('2026-12-08T21:28:32.579Z');
    expect(isoMoment('2026-12-08 22:28:32+01')).toBe('2026-12-08T21:28:32.000Z');
    expect(isoMoment(new Date('2026-12-08T07:05:00Z'))).toBe('2026-12-08T07:05:00.000Z');
    expect(isoMoment(null)).toBe('');
  });

  it('hands back what it was given rather than inventing a date', () => {
    expect(isoMoment('not a moment')).toBe('not a moment');
  });
});
