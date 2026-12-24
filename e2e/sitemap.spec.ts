import { expect, test } from '@playwright/test';
import { Client } from 'pg';
import { retiredTo } from '../src/lib/retired-paths';
import { direct } from './pages';

/**
 * The sitemap, counted against the database.
 *
 * It is asked for as a crawler would, and compared with what the tables say
 * is published. Not with the code that builds it: that code left out nine
 * pages in ten for two rounds, on purpose and with a unit test, and nothing
 * anywhere said how many there should have been.
 */
const HOSTS = ['www', 'liro', 'intelligence', 'insights', 'akademija'];

/** Every table whose rows are a page, and where a row is served. */
const PAGES: { table: string; prefix: string; drafts?: false; site?: string; only?: string }[] = [
  // `pocetna` is the home page and is listed as `/`. `/demo` hands over to the
  // enquiry until there is a demo.
  { table: 'pages', prefix: '', only: `l.slug not in ('pocetna', 'demo')` },
  { table: 'posts', prefix: '/blog' },
  { table: 'documents', prefix: '/dokumenti' },
  { table: 'knowledge_base', prefix: '/baza-znanja' },
  { table: 'glossary', prefix: '/recnik' },
  { table: 'case_studies', prefix: '/studije' },
  { table: 'courses', prefix: '/kursevi' },
  { table: 'industries', prefix: '/knjigovodstvo-za', site: 'www' },
  { table: 'calculators', prefix: '/kalkulatori', drafts: false },
  { table: 'code_lists', prefix: '/sifarnici' },
  { table: 'programs', prefix: '/programi', site: 'www' },
  {
    table: 'series',
    prefix: '/blog/serija',
    drafts: false,
    only: `exists (select 1 from posts where posts.series_id = t.id and posts._status = 'published')`,
  },
];

test('every published page of every host is in its sitemap', async ({ request }) => {
  test.skip(!process.env.DATABASE_URI, 'needs the database the site reads');
  const db = new Client({ connectionString: process.env.DATABASE_URI });
  await db.connect();
  const columns = new Set(
    (
      await db.query<{ name: string }>(
        `select table_name || '.' || column_name as name from information_schema.columns
         where table_schema = 'public'`,
      )
    ).rows.map((row) => row.name),
  );

  const expected = new Map<string, Set<string>>(HOSTS.map((host) => [host, new Set()]));
  for (const page of PAGES) {
    const own = columns.has(`${page.table}.slug`);
    const slug = own ? 't.slug' : 'l.slug';
    const { rows } = await db.query<{ site: string; slug: string }>(
      `select ${page.site ? `'${page.site}'` : 't.site::text'} as site, ${slug} as slug
       from ${page.table} t
       ${own ? '' : `join ${page.table}_locales l on l._parent_id = t.id and l._locale = 'sr'`}
       where ${slug} is not null
         ${page.drafts === false ? '' : `and t._status = 'published'`}
         ${columns.has(`${page.table}.seo_noindex`) ? 'and t.seo_noindex is not true' : ''}
         ${page.only ? `and ${page.only}` : ''}`,
    );
    for (const row of rows) expected.get(row.site)?.add(`${page.prefix}/${row.slug}`);
  }
  await db.end();

  for (const host of HOSTS) {
    const asked = direct({ site: host, path: '/sitemap.xml' });
    const xml = await (await request.get(asked.url, { headers: asked.headers })).text();
    const listed = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]!));
    const paths = new Set(listed.map((one) => one.pathname));

    const missing = [...expected.get(host)!].filter(
      (path) => !paths.has(path) && retiredTo(path) === null,
    );
    expect(missing, `${host}: published and not in the sitemap`).toEqual([]);
    test.info().annotations.push({ type: host, description: `${String(paths.size)} addresses` });

    // As it will be served: a built site gives its real address, and the real
    // address is https.
    if (!listed[0]!.hostname.endsWith('.localhost')) {
      expect(listed.filter((one) => one.protocol !== 'https:')).toEqual([]);
    }
  }
});
