import { sql } from '@payloadcms/db-postgres';
import { getPayload } from 'payload';
import config from '@payload-config';
import { search } from '../src/lib/search/query';
import { rebuild } from '../src/lib/search/store';
import { nearestPassages } from '../src/lib/search/vectors';

/**
 * Proof that a page which is not published cannot be found.
 *
 * It publishes a glossary term with a word nobody else uses, and takes it
 * down three ways: the button in the admin, a write with the seed's own
 * context, and an update straight in the database, the way a migration
 * does it. After each one the search is asked, by words and by the
 * passages behind the semantic half. It is a script and not a unit test
 * because the thing under test is the hooks, the transaction and the table
 * together.
 */
const WORD = 'kvrgozelenka';

async function main(): Promise<void> {
  const payload = await getPayload({ config });
  const db = payload.db as unknown as {
    drizzle: { execute: (query: unknown) => Promise<{ rows: Record<string, unknown>[] }> };
  };

  const left = await payload.find({
    collection: 'glossary',
    where: { slug: { equals: WORD } },
    limit: 5,
    draft: true,
    overrideAccess: true,
  });
  for (const row of left.docs) {
    await payload.delete({ collection: 'glossary', id: row.id, overrideAccess: true });
  }

  const term = await payload.create({
    collection: 'glossary',
    locale: 'sr',
    draft: true,
    overrideAccess: true,
    data: {
      site: 'insights',
      term: WORD,
      slug: WORD,
      oneLiner: 'Reč koja postoji samo u ovoj proveri.',
      definition: `Reč ${WORD} postoji samo dok traje ova provera pretrage. Kada se provera završi, briše se i ona i sve što je o njoj zapisano.`,
      _status: 'draft',
    } as never,
  });

  const found = async (): Promise<number> => {
    const answer = await search(payload, WORD, { site: 'insights', locale: 'sr', suggest: false });
    return answer.hits.length;
  };
  const expect = async (what: string, wanted: number): Promise<void> => {
    const got = await found();
    if (got !== wanted) {
      throw new Error(`${what}: found ${String(got)} pages, expected ${String(wanted)}`);
    }
    console.log(`  ${what}: ${wanted === 0 ? 'nothing found' : 'found'}`);
  };
  const set = (status: 'draft' | 'published', context: Record<string, unknown> = {}) =>
    payload.update({
      collection: 'glossary',
      id: term.id,
      locale: 'sr',
      overrideAccess: true,
      context,
      data: { _status: status, placeholder: '' } as never,
    });

  try {
    await expect('a new draft', 0);

    await set('published');
    await expect('published', 1);

    // A passage for the semantic half, with a vector made up on the spot:
    // the question is whether it is handed out, not how good it is.
    const vector = `[${[1, ...Array.from({ length: 1023 }, () => 0)].join(',')}]`;
    const documentId = `glossary_${String(term.id)}_sr`;
    const vectors = await db.drizzle.execute(
      sql.raw(`select to_regclass('search.chunks') is not null as ready`),
    );
    const semantic = vectors.rows[0]?.ready === true;
    if (semantic) {
      await db.drizzle.execute(sql`
        insert into search.chunks (document_id, collection, site, locale, title, path, text, vector)
        values (${documentId}, 'glossary', 'insights', 'sr', ${WORD}, ${`/recnik/${WORD}`},
          ${WORD}, ${vector}::vector)`);
    }
    const meant = async (what: string, wanted: boolean): Promise<void> => {
      if (!semantic) return;
      const near = await nearestPassages(payload, [1, ...Array.from({ length: 1023 }, () => 0)], {
        sites: ['insights'],
        locale: 'sr',
        limit: 5,
      });
      const there = near.some((one) => one.documentId === documentId);
      if (there !== wanted) throw new Error(`${what}: the semantic half says ${String(there)}`);
    };
    await meant('published', true);

    await set('draft');
    await expect('taken down in the admin', 0);
    await meant('taken down in the admin', false);

    await set('published');
    await expect('published again', 1);
    await set('draft', { skipRevalidate: true, seed: true });
    await expect('turned back into a draft by the seed', 0);
    await meant('turned back into a draft by the seed', false);

    await set('published');
    await expect('published again', 1);
    // Past Payload and its hooks. What notices is the rebuild that every
    // deploy and every start of the server does.
    await db.drizzle.execute(sql`update glossary set _status = 'draft' where id = ${term.id}`);
    await rebuild(payload);
    await expect('turned back into a draft by a migration', 0);
    await meant('turned back into a draft by a migration', false);
  } finally {
    await db.drizzle
      .execute(sql`delete from search.chunks where title = ${WORD}`)
      .catch(() => undefined);
    await payload.delete({ collection: 'glossary', id: term.id, overrideAccess: true });
  }
  await expect('deleted', 0);
  console.log('\n  Nothing that is not published can be found.');
}

await main().then(
  () => process.exit(0),
  (error: unknown) => {
    console.error(error);
    process.exit(1);
  },
);
