import type { NbsListType, StoredList } from './store';

/**
 * The exchange-rate feed: what a caller may ask for, and the three shapes we
 * answer in.
 *
 * Everything here is a pure function over a list already read from our own
 * database, so the whole of it is tested without a database and without the
 * bank. The route handlers do the reading and the headers and nothing else.
 *
 * The audience is not a browser. It is a bookkeeping system — Business
 * Central, SAP, a Pantheon or Minimax import, a Power Query refresh in a
 * spreadsheet — and those have two habits worth designing for. They ask for
 * one day at a time, by date, often for a date in the past, and they are
 * written by somebody who has one afternoon to make the import work. So the
 * address with no parameters at all answers today's full list, every
 * parameter has both a Serbian and an English spelling, and the CSV can be
 * bent into whatever shape the importer on the other side insists on.
 */

/**
 * A moment as strict ISO 8601, whatever the database driver handed back.
 *
 * Postgres can answer a `timestamptz` as `2026-12-08 21:28:32.579791+00`: a
 * space instead of the T, six decimal places, and a whole-hour offset
 * written as `+00`, which `Date` refuses. A person reads it fine and a
 * parser in another language often does not, and this value goes out in the
 * feed and in a `last-modified` header, so it is normalised in one place.
 */
export function isoMoment(value: Date | string | null): string {
  if (value === null) return '';
  if (value instanceof Date) return value.toISOString();
  const text = String(value)
    .replace(' ', 'T')
    .replace(/([+-]\d{2})$/, '$1:00');
  const parsed = new Date(text);
  return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toISOString();
}

export type FeedFormat = 'json' | 'xml' | 'csv';

export interface FeedQuery {
  /** A single day, as asked for. Null means "the newest list we hold". */
  date: string | null;
  /** A span, oldest and newest day, when one was asked for. */
  from: string | null;
  to: string | null;
  /** ISO codes to keep. Empty means every currency in the list. */
  currencies: string[];
  listType: NbsListType;
  /** CSV only. */
  separator: string;
  decimal: '.' | ',';
  header: boolean;
  bom: boolean;
  /** JSON only: indented for a person reading it in a browser. */
  pretty: boolean;
}

export type ParsedQuery = { ok: true; query: FeedQuery } | { ok: false; error: string };

/** A span longer than this is a mistake, or a scrape. */
export const MAX_SPAN_DAYS = 366;
/** More currencies than the bank publishes means the caller is guessing. */
const MAX_CURRENCIES = 40;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The first of the given spellings that the caller used. */
function first(params: URLSearchParams, ...names: string[]): string | null {
  for (const name of names) {
    const value = params.get(name);
    if (value !== null && value.trim() !== '') return value.trim();
  }
  return null;
}

function isTruthy(value: string): boolean {
  return ['1', 'true', 'da', 'yes', 'on'].includes(value.toLowerCase());
}

/** A date the caller wrote, or null, or an error naming what was wrong. */
function readDate(value: string | null, today: string): string | null | { error: string } {
  if (value === null) return null;
  const lower = value.toLowerCase();
  if (lower === 'danas' || lower === 'today') return today;
  if (!ISO_DATE.test(value)) {
    return { error: `Datum mora biti u obliku YYYY-MM-DD, a stigao je "${value}".` };
  }
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    return { error: `Datum "${value}" ne postoji.` };
  }
  return value;
}

function isError(value: unknown): value is { error: string } {
  return typeof value === 'object' && value !== null && 'error' in value;
}

/** Whole days between two ISO dates, which are both midnight UTC. */
function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Math.round((b - a) / 86_400_000);
}

export function parseFeedQuery(params: URLSearchParams, today: string): ParsedQuery {
  const date = readDate(first(params, 'datum', 'date'), today);
  if (isError(date)) return { ok: false, error: date.error };

  const from = readDate(first(params, 'od', 'from'), today);
  if (isError(from)) return { ok: false, error: from.error };
  const to = readDate(first(params, 'do', 'to'), today);
  if (isError(to)) return { ok: false, error: to.error };

  if (date !== null && (from !== null || to !== null)) {
    return {
      ok: false,
      error: 'Tražite ili jedan dan (datum) ili raspon (od, do), ne oboje.',
    };
  }

  // A span open at one end is closed at the obvious place: an open start at
  // the day it ends, an open end at today.
  const start = from ?? to;
  const end = from === null ? to : (to ?? today);
  if (start !== null && end !== null) {
    if (daysBetween(start, end) < 0) {
      return { ok: false, error: 'Početak raspona je posle njegovog kraja.' };
    }
    if (daysBetween(start, end) > MAX_SPAN_DAYS) {
      return { ok: false, error: `Raspon ne može biti duži od ${String(MAX_SPAN_DAYS)} dana.` };
    }
  }

  const askedCurrencies = first(params, 'valuta', 'valute', 'currency', 'currencies');
  const currencies: string[] = [];
  if (askedCurrencies !== null) {
    for (const piece of askedCurrencies.split(/[,;\s]+/).filter(Boolean)) {
      const code = piece.toUpperCase();
      if (!/^[A-Z]{3}$/.test(code)) {
        return { ok: false, error: `"${piece}" nije oznaka valute od tri slova.` };
      }
      if (!currencies.includes(code)) currencies.push(code);
    }
    if (currencies.length > MAX_CURRENCIES) {
      return { ok: false, error: `Najviše ${String(MAX_CURRENCIES)} valuta odjednom.` };
    }
  }

  const askedType = first(params, 'lista', 'listType', 'type');
  if (askedType !== null && !['1', '2', '3'].includes(askedType)) {
    return { ok: false, error: 'Vrsta liste može biti 1, 2 ili 3. Srednji kurs je lista 1.' };
  }
  const listType = (askedType === null ? 1 : Number(askedType)) as NbsListType;

  const askedDecimal = first(params, 'decimala', 'decimal');
  if (askedDecimal !== null && askedDecimal !== '.' && askedDecimal !== ',') {
    return { ok: false, error: 'Decimalni znak može biti . ili , .' };
  }
  const decimal: '.' | ',' = askedDecimal === ',' ? ',' : '.';

  const askedSeparator = first(params, 'razdvojnik', 'sep', 'separator');
  let separator = decimal === ',' ? ';' : ',';
  if (askedSeparator !== null) {
    const named: Record<string, string> = { tab: '\t', tabulator: '\t', pipe: '|', space: ' ' };
    separator = named[askedSeparator.toLowerCase()] ?? askedSeparator;
    if (separator.length !== 1) {
      return { ok: false, error: 'Razdvojnik je jedan znak, ili tab, pipe, space.' };
    }
    if (separator === decimal) {
      return { ok: false, error: 'Razdvojnik i decimalni znak ne mogu biti isti znak.' };
    }
  }

  const header = first(params, 'zaglavlje', 'header');
  const bom = first(params, 'bom');
  const pretty = first(params, 'citko', 'pretty');

  return {
    ok: true,
    query: {
      date: date,
      from: start,
      to: end,
      currencies,
      listType,
      separator,
      decimal,
      header: header === null ? true : isTruthy(header),
      bom: bom !== null && isTruthy(bom),
      pretty: pretty !== null && isTruthy(pretty),
    },
  };
}

/** The list with only the currencies that were asked for. */
export function filterList(list: StoredList, currencies: string[]): StoredList {
  if (currencies.length === 0) return list;
  return { ...list, rates: list.rates.filter((rate) => currencies.includes(rate.currency)) };
}

export interface Feed {
  /** The day asked for, when one was, so the caller can see what it got. */
  requested: string | null;
  lists: StoredList[];
}

const SOURCE = 'Narodna banka Srbije';
const SOURCE_URL = 'https://www.nbs.rs';
const PUBLISHER = 'Konfirs d.o.o. Beograd';

/**
 * JSON.
 *
 * One list is the overwhelmingly common case, so its date and its rates are
 * repeated at the top level: an importer that reads `rates[0].middle` works
 * without knowing anything about spans. `lists` is always there as well, and
 * is the only thing present for a span, so a client written against it never
 * has to branch.
 */
export function toJson(feed: Feed, query: FeedQuery): string {
  const only = feed.lists.length === 1 ? feed.lists[0] : undefined;
  const body = {
    source: SOURCE,
    sourceUrl: SOURCE_URL,
    publisher: PUBLISHER,
    base: 'RSD',
    listType: query.listType,
    requestedDate: feed.requested,
    ...(only
      ? { date: only.date, number: only.number, fetchedAt: only.fetchedAt, rates: only.rates }
      : {}),
    lists: feed.lists,
  };
  return JSON.stringify(body, null, query.pretty ? 2 : 0);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function attribute(name: string, value: string | number | null): string {
  if (value === null) return '';
  return ` ${name}="${escapeXml(String(value))}"`;
}

/** XML. Attributes rather than child elements: shorter, and easier to map. */
export function toXml(feed: Feed, query: FeedQuery): string {
  const lines: string[] = ['<?xml version="1.0" encoding="UTF-8"?>'];
  lines.push(
    `<exchangeRates${attribute('source', SOURCE)}${attribute('publisher', PUBLISHER)}` +
      `${attribute('base', 'RSD')}${attribute('listType', query.listType)}` +
      `${attribute('requestedDate', feed.requested)}>`,
  );
  for (const list of feed.lists) {
    lines.push(
      `  <list${attribute('date', list.date)}${attribute('number', list.number)}` +
        `${attribute('fetchedAt', list.fetchedAt)}>`,
    );
    for (const rate of list.rates) {
      lines.push(
        `    <rate${attribute('currency', rate.currency)}${attribute('unit', rate.unit)}` +
          `${attribute('buying', rate.buying)}${attribute('middle', rate.middle)}` +
          `${attribute('selling', rate.selling)}/>`,
      );
    }
    lines.push('  </list>');
  }
  lines.push('</exchangeRates>');
  return lines.join('\n');
}

const CSV_COLUMNS = ['date', 'currency', 'unit', 'buying', 'middle', 'selling'] as const;

function csvCell(value: string, query: FeedQuery): string {
  const written = query.decimal === ',' ? value.replace('.', ',') : value;
  return written.includes(query.separator) || written.includes('"') || written.includes('\n')
    ? `"${written.replace(/"/g, '""')}"`
    : written;
}

/**
 * CSV, with CRLF line endings as RFC 4180 asks for, because the systems that
 * read it are on Windows and some of them treat a bare newline as part of
 * the field.
 */
export function toCsv(feed: Feed, query: FeedQuery): string {
  const lines: string[] = [];
  if (query.header) lines.push(CSV_COLUMNS.join(query.separator));
  for (const list of feed.lists) {
    for (const rate of list.rates) {
      lines.push(
        [
          list.date,
          rate.currency,
          String(rate.unit),
          rate.buying ?? '',
          rate.middle,
          rate.selling ?? '',
        ]
          .map((cell) => csvCell(cell, query))
          .join(query.separator),
      );
    }
  }
  return `${query.bom ? '﻿' : ''}${lines.join('\r\n')}\r\n`;
}

export function render(format: FeedFormat, feed: Feed, query: FeedQuery): string {
  if (format === 'json') return toJson(feed, query);
  if (format === 'xml') return toXml(feed, query);
  return toCsv(feed, query);
}

export const CONTENT_TYPE: Record<FeedFormat, string> = {
  json: 'application/json; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
  csv: 'text/csv; charset=utf-8',
};
