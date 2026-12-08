import { sql } from '@payloadcms/db-postgres';
import type { Payload } from 'payload';

import { isoMoment } from './feed';
import type { NbsList, NbsRate } from './parse';

/**
 * Where the exchange rates live.
 *
 * The bank's service is called on a schedule, a few times each working day,
 * and every list it answers with is stored here. Nothing on the site calls
 * the bank: pages and calculators read this table and print the date of the
 * list they read, so a visitor always knows which day's rate they are
 * looking at. When the service cannot be reached, the last stored list is
 * still there and still shown, with its own date.
 *
 * Like the company register, this is a plain table rather than a Payload
 * collection: nobody edits a published exchange rate by hand, and it grows
 * by one list a day forever. It lives in a schema of its own, `nbs`, for the
 * same reason the register does — Payload's development schema push only
 * compares `public`, so a push cannot offer to drop it.
 */

export const NBS_SCHEMA = 'nbs';

/** The list kinds the bank publishes. 1 is the official middle rate list. */
export type NbsListType = 1 | 2 | 3;

export interface StoredList {
  listType: NbsListType;
  /** The list's number within its year, when the bank sends one. */
  number: number | null;
  /** The day the list applies to, as an ISO date. */
  date: string;
  /** When we last fetched it. */
  fetchedAt: string;
  rates: NbsRate[];
}

export async function ensureNbsTables(payload: Payload): Promise<void> {
  await payload.db.drizzle.execute(sql`create schema if not exists nbs`);
  await payload.db.drizzle.execute(sql`
    create table if not exists nbs.lists (
      list_date date not null,
      list_type smallint not null,
      list_number integer,
      fetched_at timestamptz not null default now(),
      primary key (list_date, list_type)
    )
  `);
  await payload.db.drizzle.execute(sql`
    create table if not exists nbs.rates (
      list_date date not null,
      list_type smallint not null,
      currency text not null,
      unit integer not null default 1,
      buying numeric(18, 6),
      middle numeric(18, 6) not null,
      selling numeric(18, 6),
      primary key (list_date, list_type, currency)
    )
  `);
}

/**
 * Writes one list. The same list fetched twice overwrites itself rather
 * than piling up, because the bank can correct a list within the day and
 * the later answer is the right one.
 */
export async function saveList(
  payload: Payload,
  listType: NbsListType,
  list: NbsList,
): Promise<number> {
  if (list.rates.length === 0) return 0;
  await ensureNbsTables(payload);
  await payload.db.drizzle.execute(sql`
    insert into nbs.lists (list_date, list_type, list_number, fetched_at)
    values (${list.date}, ${listType}, ${list.number}, now())
    on conflict (list_date, list_type)
    do update set list_number = excluded.list_number, fetched_at = now()
  `);
  for (const rate of list.rates) {
    await payload.db.drizzle.execute(sql`
      insert into nbs.rates (list_date, list_type, currency, unit, buying, middle, selling)
      values (${list.date}, ${listType}, ${rate.currency}, ${rate.unit},
              ${rate.buying}, ${rate.middle}, ${rate.selling})
      on conflict (list_date, list_type, currency)
      do update set unit = excluded.unit, buying = excluded.buying,
                    middle = excluded.middle, selling = excluded.selling
    `);
  }
  return list.rates.length;
}

interface ListRow {
  list_date: Date | string;
  list_type: number;
  list_number: number | null;
  fetched_at: Date | string;
}

interface RateRow {
  currency: string;
  unit: number;
  buying: string | null;
  middle: string;
  selling: string | null;
}

function rows<T>(result: unknown): T[] {
  const holder = result as { rows?: T[] };
  if (Array.isArray(holder.rows)) return holder.rows;
  return Array.isArray(result) ? (result as T[]) : [];
}

function asDate(value: Date | string | null): string {
  if (value === null) return '';
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

/**
 * The newest list we hold, or null when none has been stored yet — which is
 * the state of every checkout until the bank's credentials are in `.env`.
 * Callers show "no rate yet" rather than a number they invented.
 *
 * It answers null rather than throwing when the tables are missing, so a
 * fresh database renders the same way as an empty one.
 */
export async function latestList(
  payload: Payload,
  listType: NbsListType = 1,
): Promise<StoredList | null> {
  try {
    const head = rows<ListRow>(
      await payload.db.drizzle.execute(sql`
        select list_date, list_type, list_number, fetched_at
        from nbs.lists where list_type = ${listType}
        order by list_date desc limit 1
      `),
    )[0];
    if (!head) return null;
    return await withRates(payload, head, listType);
  } catch {
    return null;
  }
}

/** One currency out of the newest list, for a calculator that needs one. */
export async function latestRate(
  payload: Payload,
  currency: string,
  listType: NbsListType = 1,
): Promise<{ rate: NbsRate; date: string } | null> {
  const list = await latestList(payload, listType);
  if (!list) return null;
  const rate = list.rates.find((item) => item.currency === currency.toUpperCase());
  return rate ? { rate, date: list.date } : null;
}

/** How many lists we hold, for the reports page in the admin. */
export async function nbsStatus(
  payload: Payload,
): Promise<{ lists: number; latest: string } | null> {
  try {
    const row = rows<{ lists: number; latest: Date | string | null }>(
      await payload.db.drizzle.execute(sql`
        select count(*)::int as lists, max(list_date) as latest from nbs.lists
      `),
    )[0];
    if (!row || !row.lists) return null;
    return { lists: row.lists, latest: asDate(row.latest) };
  } catch {
    return null;
  }
}

/**
 * The list in force on a given day.
 *
 * Not "the list published that day": the bank publishes on working days, so
 * a Sunday, a holiday or a day the job did not run has no list of its own.
 * An accountant posting a document dated Sunday uses the last list published
 * before it, and so does every ERP that asks us for one. The answer carries
 * both dates, the one asked for and the one the list actually bears, so the
 * caller can see which day's rate it got.
 *
 * A day before the first list we hold answers null rather than reaching
 * forward to a later list, because a rate that did not exist yet is an
 * invention.
 */
export async function listInForce(
  payload: Payload,
  date: string,
  listType: NbsListType = 1,
): Promise<StoredList | null> {
  try {
    const head = rows<ListRow>(
      await payload.db.drizzle.execute(sql`
        select list_date, list_type, list_number, fetched_at
        from nbs.lists
        where list_type = ${listType} and list_date <= ${date}
        order by list_date desc limit 1
      `),
    )[0];
    if (!head) return null;
    return await withRates(payload, head, listType);
  } catch {
    return null;
  }
}

/**
 * Every list published within a span of days, oldest first.
 *
 * This is what a system asks for when it has been offline and is catching
 * up, so the span is capped by the caller rather than here; the route
 * refuses a span wider than a year before it ever reaches this.
 */
export async function listsBetween(
  payload: Payload,
  from: string,
  to: string,
  listType: NbsListType = 1,
): Promise<StoredList[]> {
  try {
    const heads = rows<ListRow>(
      await payload.db.drizzle.execute(sql`
        select list_date, list_type, list_number, fetched_at
        from nbs.lists
        where list_type = ${listType} and list_date >= ${from} and list_date <= ${to}
        order by list_date asc
      `),
    );
    const lists: StoredList[] = [];
    for (const head of heads) lists.push(await withRates(payload, head, listType));
    return lists;
  } catch {
    return [];
  }
}

/** The days we hold a list for, newest first, for the date chips on the page. */
export async function recentDates(
  payload: Payload,
  listType: NbsListType = 1,
  limit = 10,
): Promise<string[]> {
  try {
    const found = rows<{ list_date: Date | string }>(
      await payload.db.drizzle.execute(sql`
        select list_date from nbs.lists
        where list_type = ${listType}
        order by list_date desc limit ${limit}
      `),
    );
    return found.map((row) => asDate(row.list_date));
  } catch {
    return [];
  }
}

/** Every currency we have ever stored a rate for, for the currency chips. */
export async function knownCurrencies(
  payload: Payload,
  listType: NbsListType = 1,
): Promise<string[]> {
  try {
    const found = rows<{ currency: string }>(
      await payload.db.drizzle.execute(sql`
        select distinct currency from nbs.rates
        where list_type = ${listType} order by currency
      `),
    );
    return found.map((row) => row.currency);
  } catch {
    return [];
  }
}

/** The rates belonging to one list head. */
async function withRates(
  payload: Payload,
  head: ListRow,
  listType: NbsListType,
): Promise<StoredList> {
  const date = asDate(head.list_date);
  const rates = rows<RateRow>(
    await payload.db.drizzle.execute(sql`
      select currency, unit, buying, middle, selling
      from nbs.rates where list_type = ${listType} and list_date = ${date}
      order by currency
    `),
  );
  return {
    listType,
    number: head.list_number,
    date,
    fetchedAt: isoMoment(head.fetched_at),
    rates: rates.map((row) => ({
      currency: row.currency,
      unit: Number(row.unit) || 1,
      buying: row.buying === null ? null : String(row.buying),
      middle: String(row.middle),
      selling: row.selling === null ? null : String(row.selling),
    })),
  };
}
