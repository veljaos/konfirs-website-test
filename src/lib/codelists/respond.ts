import { createHash } from 'node:crypto';
import { headers } from 'next/headers';

import { DEFAULT_LOCALE } from '@/lib/i18n/locales';
import { docBySlug, listByCollection } from '@/lib/payload/queries';
import { serves } from '@/lib/routes';
import { siteFromHost } from '@/lib/site';
import { toCsv, xmlAttribute, escapeXml, type CsvOptions } from '@/lib/table-export';

import { filterRows, parseTable, type CodeTable } from './parse';
import { calendarDay } from '@/lib/time/day';

/**
 * The code lists, for a program rather than a reader.
 *
 * `/sifarnici.json` with nothing after it is the index: every list we
 * publish, with its name, its publisher and how many rows it holds, so a
 * system can discover what is here without anybody writing a list of
 * addresses down. `?lista=<slug>` is one list.
 *
 * The same manners as the exchange-rate feed, for the same reason: an
 * `etag`, an open `access-control-allow-origin`, `noindex`, and errors as
 * JSON whatever the format asked for.
 */

export type ListFormat = 'json' | 'xml' | 'csv';

const CORS: Record<string, string> = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, HEAD, OPTIONS',
  'access-control-allow-headers': 'content-type, if-none-match',
  'access-control-expose-headers': 'etag',
  'access-control-max-age': '86400',
};

const CONTENT_TYPE: Record<ListFormat, string> = {
  json: 'application/json; charset=utf-8',
  xml: 'application/xml; charset=utf-8',
  csv: 'text/csv; charset=utf-8',
};

function fail(status: number, message: string): Response {
  return Response.json(
    { error: message },
    { status, headers: { ...CORS, 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } },
  );
}

export function listsPreflight(): Response {
  return new Response(null, { status: 204, headers: CORS });
}

interface Row {
  slug?: unknown;
  name?: unknown;
  intro?: unknown;
  authority?: unknown;
  authorityUrl?: unknown;
  validFrom?: unknown;
  data?: unknown;
  updatedAt?: unknown;
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

/** The CSV switches the caller asked for, shared with the rate feed. */
function csvOptions(params: URLSearchParams): CsvOptions | { error: string } {
  const asked = params.get('decimala') ?? params.get('decimal');
  if (asked !== null && asked !== '.' && asked !== ',') {
    return { error: 'Decimalni znak može biti . ili , .' };
  }
  const decimal: '.' | ',' = asked === ',' ? ',' : '.';

  const askedSeparator = params.get('razdvojnik') ?? params.get('sep');
  let separator = decimal === ',' ? ';' : ',';
  if (askedSeparator !== null && askedSeparator !== '') {
    const named: Record<string, string> = { tab: '\t', pipe: '|', space: ' ' };
    separator = named[askedSeparator.toLowerCase()] ?? askedSeparator;
    if (separator.length !== 1) return { error: 'Razdvojnik je jedan znak, ili tab, pipe, space.' };
    if (separator === decimal) {
      return { error: 'Razdvojnik i decimalni znak ne mogu biti isti znak.' };
    }
  }

  const header = params.get('zaglavlje') ?? params.get('header');
  const bom = params.get('bom');
  return {
    separator,
    decimal,
    header: header === null ? true : !['0', 'false', 'ne', 'no', 'off'].includes(header),
    bom: bom !== null && ['1', 'true', 'da', 'yes', 'on'].includes(bom),
  };
}

export async function serveLists(request: Request, format: ListFormat): Promise<Response> {
  const site = siteFromHost((await headers()).get('host'));
  if (!serves(site, 'sifarnici')) return fail(404, 'Ovaj sajt ne objavljuje šifarnike.');

  const url = new URL(request.url);
  const options = csvOptions(url.searchParams);
  if ('error' in options) return fail(400, options.error);

  const slug = (url.searchParams.get('lista') ?? url.searchParams.get('list') ?? '').trim();
  const query = (url.searchParams.get('q') ?? url.searchParams.get('pretraga') ?? '').trim();

  const body = slug
    ? await oneList(site, slug, query, format, options)
    : await index(site, format, options);
  if (typeof body !== 'string') return fail(body.status, body.error);

  const etag = `"${createHash('sha1').update(body).digest('hex').slice(0, 32)}"`;
  const headerBag = new Headers({
    ...CORS,
    'content-type': CONTENT_TYPE[format],
    // A code list changes when an authority publishes a new one, which is
    // a few times a year. An hour of caching costs nobody anything.
    'cache-control': 'public, max-age=3600, stale-while-revalidate=86400',
    'x-robots-tag': 'noindex',
    etag,
  });
  if (request.headers.get('if-none-match') === etag) {
    return new Response(null, { status: 304, headers: headerBag });
  }
  return new Response(body, { headers: headerBag });
}

type Failure = { status: number; error: string };

async function index(
  site: ReturnType<typeof siteFromHost>,
  format: ListFormat,
  options: CsvOptions,
): Promise<string | Failure> {
  const found = await listByCollection('code-lists', {
    site,
    locale: DEFAULT_LOCALE,
    limit: 200,
    sort: 'name',
  });
  const rows = (found.docs as Row[]).map((row) => ({
    slug: text(row.slug),
    name: text(row.name),
    authority: text(row.authority),
    validFrom: calendarDay(row.validFrom as string | Date | undefined),
    rows: parseTable(text(row.data)).rows.length,
    updatedAt: text(row.updatedAt),
  }));

  if (format === 'json') return JSON.stringify({ lists: rows });
  if (format === 'csv') {
    return toCsv(
      ['slug', 'name', 'authority', 'validFrom', 'rows'],
      rows.map((row) => [row.slug, row.name, row.authority, row.validFrom, String(row.rows)]),
      options,
    );
  }

  const lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<codeLists>'];
  for (const row of rows) {
    lines.push(
      `  <list${xmlAttribute('slug', row.slug)}${xmlAttribute('name', row.name)}` +
        `${xmlAttribute('authority', row.authority)}${xmlAttribute('validFrom', row.validFrom)}` +
        `${xmlAttribute('rows', row.rows)}/>`,
    );
  }
  lines.push('</codeLists>');
  return lines.join('\n');
}

async function oneList(
  site: ReturnType<typeof siteFromHost>,
  slug: string,
  query: string,
  format: ListFormat,
  options: CsvOptions,
): Promise<string | Failure> {
  const found = (await docBySlug('code-lists', slug, DEFAULT_LOCALE, site)) as Row | null;
  if (!found) return { status: 404, error: `Nema šifarnika sa oznakom "${slug}".` };

  const table = parseTable(text(found.data));
  const rows = filterRows(table, query);

  if (format === 'json') {
    return JSON.stringify({
      slug: text(found.slug),
      name: text(found.name),
      authority: text(found.authority),
      authorityUrl: text(found.authorityUrl),
      validFrom: calendarDay(found.validFrom as string | Date | undefined),
      updatedAt: text(found.updatedAt),
      columns: table.columns,
      // Objects keyed by the column name, so the answer says what each cell
      // is without the caller having to count columns.
      rows: rows.map((row) => Object.fromEntries(table.columns.map((c, i) => [c, row[i] ?? '']))),
    });
  }

  if (format === 'csv') return toCsv(table.columns, rows, options);

  const lines = ['<?xml version="1.0" encoding="UTF-8"?>'];
  lines.push(
    `<codeList${xmlAttribute('slug', text(found.slug))}${xmlAttribute('name', text(found.name))}` +
      `${xmlAttribute('authority', text(found.authority))}` +
      `${xmlAttribute('validFrom', calendarDay(found.validFrom as string | Date | undefined))}>`,
  );
  for (const row of rows) {
    lines.push('  <row>');
    table.columns.forEach((column, index) => {
      lines.push(`    <cell${xmlAttribute('name', column)}>${escapeXml(row[index] ?? '')}</cell>`);
    });
    lines.push('  </row>');
  }
  lines.push('</codeList>');
  return lines.join('\n');
}

export type { CodeTable };
