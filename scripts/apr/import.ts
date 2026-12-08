import fs from 'node:fs';
import https from 'node:https';
import path from 'node:path';
import tls from 'node:tls';
import { sql } from '@payloadcms/db-postgres';
import { getPayload } from 'payload';
import config from '@payload-config';
import { ensureAprTable } from '../../src/lib/apr/companies';

/**
 * `pnpm apr:import` — refresh the local copy of the APR company register.
 *
 * APR publishes one file and no query interface, so the whole register is
 * downloaded and written into `apr.companies`, and every lookup the site
 * makes is a local one. The file changes about once a month; running this
 * more often than that only moves the same rows around.
 *
 * The file is some 58 MB of JSON shaped
 *
 *   { "DatumPreseka": "2026-11-30", "Podaci": { "<matični broj>": { ... } } }
 *
 * and it is read company by company rather than parsed in one piece, so
 * the job holds a few thousand rows in memory instead of six hundred
 * thousand objects.
 *
 * Pass a path to use a file already on disk:
 *   pnpm apr:import ./apr.json
 */

const URL_DEFAULT = 'https://openapi.apr.gov.rs/api/opendata/companies';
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

function download(url: string): Promise<string> {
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
        if (chunks.length % 200 === 0) {
          process.stdout.write(`\r  ${(seen / 1_000_000).toFixed(1)} MB`);
        }
      });
      response.on('end', () => {
        process.stdout.write(`\r  ${(seen / 1_000_000).toFixed(1)} MB\n`);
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

async function main(): Promise<void> {
  const from = process.argv[2];
  const payload = await getPayload({ config });

  console.log(from ? `Reading ${from}` : `Downloading ${URL_DEFAULT}`);
  const text = from ? await fs.promises.readFile(from, 'utf8') : await download(URL_DEFAULT);

  const snapshot = snapshotOf(text);
  console.log(`APR cut-off date: ${snapshot}`);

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
    process.stdout.write(`\r  ${written.toLocaleString('sr-RS')} companies`);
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

  // Rows the register no longer lists: struck off, or renumbered.
  const gone = await payload.db.drizzle.execute(
    sql`delete from apr.companies where snapshot < ${snapshot}::date`,
  );
  const removed = (gone as unknown as { rowCount?: number }).rowCount ?? 0;

  console.log(`\n  ${written.toLocaleString('sr-RS')} companies written`);
  if (removed) console.log(`  ${removed.toLocaleString('sr-RS')} no longer in the register`);
  console.log('');
}

await main();
process.exit(0);
