import { sql } from '@payloadcms/db-postgres';
import type { Payload } from 'payload';

/**
 * The company register, as far as it is public.
 *
 * APR publishes one bulk file of registered companies and nothing else:
 * there is no per-company endpoint and no query parameter, so the file is
 * imported into a table of our own once a month and every lookup is local.
 * See `scripts/apr/import.ts`.
 *
 * What the file does NOT carry is the PIB. It is keyed by matični broj, and
 * the tax number appears nowhere in it, so a PIB cannot be resolved from
 * these data at all. The questionnaire asks for either number, looks up the
 * one it can, and falls back to a typed company name for the other.
 *
 * The table is not a Payload collection on purpose. It holds well over a
 * hundred thousand rows that nobody edits by hand, it is replaced wholesale
 * every month, and it has one access pattern: find one row by its key.
 *
 * It lives in a schema of its own, `apr`, and not in `public`. Payload's
 * development schema push compares `public` against the collections and
 * offers to drop whatever it does not recognise, which on the first run
 * meant offering to delete this table. A separate schema is outside what
 * it compares, so the register survives every push.
 */

export interface AprCompany {
  /** Matični broj: the eight-digit registration number, the file's own key. */
  mb: string;
  name: string;
  legalForm: string;
  municipality: string;
  status: string;
  activityCode: string;
  foundedOn: string | null;
  /** The cut-off date of the APR file this row came from. */
  snapshot: string;
}

/** The lookup key a visitor typed, read for what it can be. */
export type CompanyKey =
  | { kind: 'mb'; value: string }
  | { kind: 'pib'; value: string }
  | { kind: 'unknown'; value: string };

/**
 * Nine digits is a PIB, eight is a matični broj. Both are written with
 * spaces, dots and dashes often enough that none of them is taken as part
 * of the number.
 */
export function readCompanyKey(raw: string): CompanyKey {
  const value = raw.replace(/\D+/g, '');
  if (value.length === 8) return { kind: 'mb', value };
  if (value.length === 9) return { kind: 'pib', value };
  return { kind: 'unknown', value };
}

export const APR_SCHEMA = 'apr';
export const APR_TABLE = 'apr.companies';

/** Creates the table if it is not there yet. Safe to call on every import. */
export async function ensureAprTable(payload: Payload): Promise<void> {
  await payload.db.drizzle.execute(sql`create schema if not exists apr`);
  await payload.db.drizzle.execute(sql`
    create table if not exists apr.companies (
      mb text primary key,
      name text not null,
      legal_form text not null default '',
      municipality text not null default '',
      status text not null default '',
      activity_code text not null default '',
      founded_on date,
      snapshot date not null
    )
  `);
}

interface Row {
  mb: string;
  name: string;
  legal_form: string;
  municipality: string;
  status: string;
  activity_code: string;
  founded_on: Date | string | null;
  snapshot: Date | string;
}

function toCompany(row: Row): AprCompany {
  return {
    mb: row.mb,
    name: row.name,
    legalForm: row.legal_form,
    municipality: row.municipality,
    status: row.status,
    activityCode: row.activity_code,
    foundedOn: asDate(row.founded_on),
    snapshot: asDate(row.snapshot) ?? '',
  };
}

function asDate(value: Date | string | null): string | null {
  if (value === null) return null;
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

/**
 * One company by its matični broj, or null when the register does not have
 * it: a company founded since the last monthly file, a sole trader, which
 * this register does not cover at all, or a number that is simply wrong.
 *
 * It answers null rather than throwing when the table is missing, which is
 * the state of a checkout that has never run the import.
 */
export async function findByMb(payload: Payload, mb: string): Promise<AprCompany | null> {
  if (!/^\d{8}$/.test(mb)) return null;
  try {
    const result = await payload.db.drizzle.execute(sql`
      select mb, name, legal_form, municipality, status, activity_code, founded_on, snapshot
      from apr.companies where mb = ${mb} limit 1
    `);
    const rows = (result as unknown as { rows?: Row[] }).rows ?? (result as unknown as Row[]);
    const row = Array.isArray(rows) ? rows[0] : undefined;
    return row ? toCompany(row) : null;
  } catch {
    return null;
  }
}

/** How many rows the table holds, and the date of the file they came from. */
export async function aprSnapshot(
  payload: Payload,
): Promise<{ rows: number; snapshot: string } | null> {
  try {
    const result = await payload.db.drizzle.execute(sql`
      select count(*)::int as rows, max(snapshot) as snapshot from apr.companies
    `);
    const rows =
      (result as unknown as { rows?: { rows: number; snapshot: Date | string | null }[] }).rows ??
      (result as unknown as { rows: number; snapshot: Date | string | null }[]);
    const row = Array.isArray(rows) ? rows[0] : undefined;
    if (!row || !row.rows) return null;
    return { rows: row.rows, snapshot: asDate(row.snapshot) ?? '' };
  } catch {
    return null;
  }
}
