import fs from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import tls from 'node:tls';
import { sql } from '@payloadcms/db-postgres';
import type { Payload } from 'payload';

import { ensureAprTable } from './companies';

/**
 * Importing the APR company register.
 *
 * APR publishes one bulk file of registered companies and no query
 * interface at all, so the whole register is written into `apr.companies`
 * and every lookup the site makes is local. Nothing calls APR while a
 * visitor types.
 *
 * The file changes about once a month, which is how often the import runs:
 * as a scheduled Payload job (see `src/payload/jobs`) on the server, and by
 * hand with `pnpm apr:import` on a machine that has just been set up.
 *
 * The file is some 58 MB of JSON shaped
 *
 *   { "DatumPreseka": "2026-11-30", "Podaci": { "<matični broj>": { ... } } }
 *
 * and it is read company by company rather than parsed in one piece, so the
 * import holds a few thousand rows in memory instead of six hundred
 * thousand objects.
 */

export type Log = (line: string) => void;

export interface ImportResult {
  /** The cut-off date the file names for itself. */
  snapshot: string;
  written: number;
  /** Rows that are no longer in the register: struck off, or renumbered. */
  removed: number;
}

export const APR_URL = 'https://openapi.apr.gov.rs/api/opendata/companies';

const BATCH = 2000;

interface Entry {
  PoslovnoIme?: string;
  NazivPravneForme?: string;
  NazivOpstine?: string;
  NazivStatus?: string;
  SifraDelatnosti?: string;
  DatumOsnivanja?: string;
}

/**
 * Node ships the public roots but will not chase a chain a server failed to
 * send, and APR's server sends only its leaf. See certs/README.md.
 */
function certificateAuthorities(): string[] | undefined {
  const file = process.env.APR_CA_FILE ?? path.join(process.cwd(), 'certs/apr-intermediate.pem');
  if (!fs.existsSync(file)) return undefined;
  return [...tls.rootCertificates, fs.readFileSync(file, 'utf8')];
}

function download(url: string, log: Log): Promise<string> {
  return new Promise((resolve, reject) => {
    const request = https.get(url, { ca: certificateAuthorities() }, (response) => {
      const status = response.statusCode ?? 0;
      if (status !== 200) {
        response.resume();
        reject(new Error(`APR answered ${String(status)} for ${url}`));
        return;
      }
      const chunks: Buffer[] = [];
      let seen = 0;
      response.on('data', (chunk: Buffer) => {
        chunks.push(chunk);
        seen += chunk.length;
      });
      response.on('end', () => {
        log(`  ${(seen / 1_000_000).toFixed(1)} MB downloaded`);
        resolve(Buffer.concat(chunks).toString('utf8'));
      });
      response.on('error', reject);
    });
    request.on('error', reject);
    request.setTimeout(10 * 60 * 1000, () => {
      request.destroy(new Error('APR did not answer within ten minutes'));
    });
  });
}

/** The cut-off date the file names for itself, or today if it names none. */
function snapshotOf(text: string): string {
  const match = /"DatumPreseka"\s*:\s*"(\d{4}-\d{2}-\d{2})"/.exec(text.slice(0, 2000));
  return match?.[1] ?? new Date().toISOString().slice(0, 10);
}

/**
 * Walks the `Podaci` object and yields one company at a time. It tracks
 * brace depth and string state rather than parsing, so the file's layout,
 * pretty-printed or not, makes no difference.
 */
function* companies(text: string): Generator<[string, Entry]> {
  const start = text.indexOf('"Podaci"');
  if (start < 0) throw new Error('The APR file has no "Podaci" object.');
  let index = text.indexOf('{', text.indexOf(':', start));
  if (index < 0) throw new Error('The APR file\'s "Podaci" is not an object.');
  index += 1;

  while (index < text.length) {
    const keyStart = text.indexOf('"', index);
    if (keyStart < 0) return;
    // A closing brace before the next key means the object has ended.
    const close = text.indexOf('}', index);
    if (close >= 0 && close < keyStart && text.slice(index, close).trim() === '') return;
    const keyEnd = text.indexOf('"', keyStart + 1);
    if (keyEnd < 0) return;
    const key = text.slice(keyStart + 1, keyEnd);

    const objectStart = text.indexOf('{', keyEnd);
    if (objectStart < 0) return;
    let depth = 0;
    let inString = false;
    let escaped = false;
    let cursor = objectStart;
    for (; cursor < text.length; cursor += 1) {
      const char = text[cursor];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (char === '\\') {
        escaped = true;
        continue;
      }
      if (char === '"') {
        inString = !inString;
        continue;
      }
      if (inString) continue;
      if (char === '{') depth += 1;
      else if (char === '}') {
        depth -= 1;
        if (depth === 0) break;
      }
    }
    if (depth !== 0) return;
    yield [key, JSON.parse(text.slice(objectStart, cursor + 1)) as Entry];
    index = cursor + 1;
  }
}

function date(value: string | undefined): string | null {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

/**
 * Replaces the local register with the published one.
 *
 * `from` reads a file already on disk instead of downloading, which is how
 * the import is tested and how a second machine is set up from one
 * download.
 */
export async function importRegister(
  payload: Payload,
  { from, log = () => {} }: { from?: string; log?: Log } = {},
): Promise<ImportResult> {
  log(from ? `Reading ${from}` : `Downloading ${APR_URL}`);
  const text = from ? await fs.promises.readFile(from, 'utf8') : await download(APR_URL, log);

  const snapshot = snapshotOf(text);
  log(`APR cut-off date: ${snapshot}`);

  await ensureAprTable(payload);

  type Row = [string, string, string, string, string, string, string | null, string];
  let batch: Row[] = [];
  let written = 0;

  const flush = async (): Promise<void> => {
    if (!batch.length) return;
    const values = batch.map(
      (row) =>
        sql`(${row[0]}, ${row[1]}, ${row[2]}, ${row[3]}, ${row[4]}, ${row[5]}, ${row[6]}::date, ${row[7]}::date)`,
    );
    await payload.db.drizzle.execute(sql`
      insert into apr.companies
        (mb, name, legal_form, municipality, status, activity_code, founded_on, snapshot)
      values ${sql.join(values, sql`, `)}
      on conflict (mb) do update set
        name = excluded.name,
        legal_form = excluded.legal_form,
        municipality = excluded.municipality,
        status = excluded.status,
        activity_code = excluded.activity_code,
        founded_on = excluded.founded_on,
        snapshot = excluded.snapshot
    `);
    written += batch.length;
    batch = [];
  };

  for (const [mb, entry] of companies(text)) {
    if (!/^\d{8}$/.test(mb)) continue;
    batch.push([
      mb,
      entry.PoslovnoIme ?? '',
      entry.NazivPravneForme ?? '',
      entry.NazivOpstine ?? '',
      entry.NazivStatus ?? '',
      entry.SifraDelatnosti ?? '',
      date(entry.DatumOsnivanja),
      snapshot,
    ]);
    if (batch.length >= BATCH) await flush();
  }
  await flush();

  const gone = await payload.db.drizzle.execute(
    sql`delete from apr.companies where snapshot < ${snapshot}::date`,
  );
  const removed = (gone as unknown as { rowCount?: number }).rowCount ?? 0;

  return { snapshot, written, removed };
}
