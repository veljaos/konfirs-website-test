/**
 * Words and sentences that must not be in the database any more.
 *
 * The seed only creates. A sentence we stopped saying in round six is still
 * in a database seeded in round five, and no amount of editing the seed
 * changes that. The one-time data migrations are what take it out, and this
 * is what proves they did: every text column of every table, read for every
 * phrase we have retired.
 *
 * `pnpm check:phrases` prints what it found and exits 1 if it found
 * anything. It is run against a database migrated from round five in CI.
 */
import { Client } from 'pg';

/** A phrase, and the decision that retired it. */
export interface Retired {
  phrase: string;
  why: string;
  /** Columns where the phrase is allowed to remain, as `table.column`. */
  except?: string[];
}

export const RETIRED: Retired[] = [
  { phrase: 'nema telefona', why: 'R6: the site no longer says it has no telephone.' },
  { phrase: 'Zašto nema telefona', why: 'R6: the whole block went.' },
  { phrase: 'Nemamo telefon', why: 'R6: the same sentence, another wording.' },
  { phrase: 'Telefon nemamo', why: 'R6: the same sentence, another wording.' },
  { phrase: 'Ne držimo telefon', why: 'R6: the same sentence, another wording.' },
  { phrase: 'Vi ne zovete', why: 'R6: we no longer talk about who calls whom.' },
  { phrase: 'Bez poziva', why: 'R6: the same.' },
  { phrase: 'Bez telefona', why: 'R6: the same.' },
  {
    phrase: 'Telefon ne objavljujemo',
    why: 'R6: another wording of the same, written into O nama in round 7c and taken out again.',
  },
  { phrase: 'ne zovemo', why: 'R6: the same.' },
  {
    phrase: 'portfelj',
    why: 'R7b-20: accountants do not use the word; it is an office, or clients.',
  },
  {
    phrase: 'test-samostalnosti-sta-gledati-pre-potpisa',
    why: 'R7: the post became a calculator.',
  },
  { phrase: 'test-samostalnosti-u-praksi', why: 'R7: the entry became a calculator.' },
  { phrase: 'Šta je test samostalnosti i da li me se tiče?', why: 'R7: the FAQ answer went.' },
  { phrase: 'potvrdu ili sertifikat', why: 'R7: a training issues one document, not a choice.' },
  { phrase: 'Probajte 30 dana', why: 'R2: there is no trial, there is a demo.' },
  { phrase: 'Probajte besplatno', why: 'R2: the same.' },
  { phrase: 'Bez kartice', why: 'R2: the same.' },
  { phrase: 'liro-folio', why: 'R3: a visitor reads Liro Folio.', except: ['*.slug', '*.href'] },
  { phrase: 'liro-bridge', why: 'R3: a visitor reads Liro Bridge.', except: ['*.slug', '*.href'] },
  { phrase: 'uskoro', why: 'R2: nothing on Liro is announced as coming.' },
  {
    phrase: 'POPDV',
    why: 'R7c-H1: the form is abolished from 01.01.2027, so nothing asks for it.',
    except: ['search_queries.query', 'search_queries.normalized'],
  },
];

interface Hit {
  phrase: string;
  where: string;
  sample: string;
}

export async function findRetired(connection: string): Promise<Hit[]> {
  const client = new Client({ connectionString: connection });
  await client.connect();
  try {
    const columns = await client.query<{ table_name: string; column_name: string }>(
      `select table_name, column_name
         from information_schema.columns
        where table_schema = 'public'
          and data_type in ('text', 'character varying')
          -- Payload's version tables and the settings change log are a
          -- record of what the site used to say. A migration rewrites what
          -- is published; rewriting the history of what was published would
          -- destroy the only thing those rows are for.
          and table_name not like '\\_%'
          and table_name not like 'settings\\_changes%'
          -- An address nobody reads: the old one a redirect leads away from,
          -- and the page a title in the settings belongs to.
          and (table_name, column_name) not in
              (('redirects', 'from'), ('site_settings_sites_route_words', 'path'))
        order by table_name, column_name`,
    );

    const hits: Hit[] = [];
    for (const entry of RETIRED) {
      for (const column of columns.rows) {
        const where = `${column.table_name}.${column.column_name}`;
        if (
          entry.except?.some(
            (pattern) =>
              pattern === where || (pattern.startsWith('*.') && where.endsWith(pattern.slice(1))),
          )
        ) {
          continue;
        }
        const found = await client.query<{ value: string }>(
          `select "${column.column_name}" as value
             from "${column.table_name}"
            where "${column.column_name}" ilike $1
            limit 1`,
          [`%${entry.phrase}%`],
        );
        if (found.rowCount) {
          hits.push({ phrase: entry.phrase, where, sample: found.rows[0]!.value.slice(0, 160) });
        }
      }
    }
    return hits;
  } finally {
    await client.end();
  }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split('/').pop() ?? '')) {
  const connection = process.env.DATABASE_URI;
  if (!connection) {
    console.error('DATABASE_URI nije postavljen.');
    process.exit(1);
  }
  const hits = await findRetired(connection);
  if (hits.length === 0) {
    console.log('Nijedna povučena rečenica nije ostala u bazi.');
    process.exit(0);
  }
  for (const hit of hits) {
    console.error(`  ${hit.where}: „${hit.phrase}”\n    ${hit.sample}`);
  }
  console.error(`\nOstalo: ${String(hits.length)}.`);
  process.exit(1);
}
