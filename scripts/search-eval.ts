import { getPayload } from 'payload';
import type { Payload } from 'payload';
import config from '@payload-config';
import fixture from '../fixtures/search-eval.json';
import { search as lexical } from '../src/lib/search/query';
import { hybridSearch, semantic } from '../src/lib/search/hybrid';
import { embeddingsConfigured } from '../src/lib/search/embed';
import { meiliConfigured } from '../src/lib/search/meili';
import { vectorsReady } from '../src/lib/search/vectors';
import type { Locale } from '../src/lib/i18n/locales';
import type { SiteKey } from '../src/lib/site';

/**
 * `pnpm search:eval` — does the search find the right thing?
 *
 * The measure is hit@3: of the questions, how many have the right document
 * in the first three results. Three, not one, because a search page shows
 * several and a reader scans them; and because the honest claim for a search
 * is "it is on the screen", not "it is the first line".
 *
 * Three numbers, for the three ways of searching, so that the semantic half
 * has to earn its memory rather than be assumed to help. The questions come
 * from `fixtures/search-eval.json` and from the admin collection, where
 * Veljko adds the ones he actually hears.
 *
 * It needs a seeded database, a filled index and the embedding worker. Any
 * of them missing is reported rather than guessed around.
 */

interface Question {
  ask: string;
  expect: string;
  from: 'fixture' | 'admin';
}

const AT = 3;

function same(path: string, expected: string): boolean {
  const clean = (value: string) => value.replace(/\/+$/, '').toLowerCase();
  return clean(path) === clean(expected);
}

async function questionsFrom(payload: Payload, site: SiteKey): Promise<Question[]> {
  const out: Question[] = fixture.questions.map((row) => ({
    ask: row.ask,
    expect: row.expect,
    from: 'fixture' as const,
  }));

  const found = await payload
    .find({
      collection: 'searchQuestions' as never,
      where: { site: { equals: site } },
      limit: 0,
      pagination: false,
      depth: 0,
      overrideAccess: true,
    })
    .catch(() => null);

  for (const row of (found?.docs ?? []) as { ask?: unknown; expect?: unknown }[]) {
    if (typeof row.ask === 'string' && typeof row.expect === 'string') {
      out.push({ ask: row.ask, expect: row.expect, from: 'admin' });
    }
  }
  return out;
}

async function main(): Promise<void> {
  const site = fixture.site as SiteKey;
  const locale = fixture.locale as Locale;
  const payload = await getPayload({ config });

  const haveWords = meiliConfigured();
  const haveVectors = embeddingsConfigured() && (await vectorsReady(payload));

  console.log('');
  console.log(`  Leksički (Meilisearch): ${haveWords ? 'da' : 'ne, pa je to baza'}`);
  console.log(`  Semantički (bge-m3 + pgvector): ${haveVectors ? 'da' : 'NE'}`);

  const questions = await questionsFrom(payload, site);
  console.log(`  Pitanja: ${String(questions.length)}\n`);

  const score = { lexical: 0, semantic: 0, hybrid: 0 };
  const missed: { ask: string; expect: string; where: string[] }[] = [];

  for (const question of questions) {
    const words = await lexical(payload, question.ask, { site, locale, limit: AT });
    const meaning = await semantic(payload, question.ask, { site, locale }, AT);
    const both = await hybridSearch(payload, question.ask, { site, locale, limit: AT });

    const inWords = words.hits.some((hit) => same(hit.path, question.expect));
    const inMeaning = meaning.some((hit) => same(hit.path, question.expect));
    const inBoth = both.hits.some((hit) => same(hit.path, question.expect));

    if (inWords) score.lexical += 1;
    if (inMeaning) score.semantic += 1;
    if (inBoth) score.hybrid += 1;

    if (!inBoth) {
      missed.push({
        ask: question.ask,
        expect: question.expect,
        where: both.hits.map((hit) => hit.path),
      });
    }
  }

  const percent = (count: number) =>
    `${((count / questions.length) * 100).toFixed(1).padStart(5)} %  (${String(count)}/${String(
      questions.length,
    )})`;

  console.log('  hit@3');
  console.log(`    samo reči       ${percent(score.lexical)}`);
  console.log(`    samo smisao     ${percent(score.semantic)}`);
  console.log(`    oba zajedno     ${percent(score.hybrid)}`);

  if (missed.length) {
    console.log(`\n  Nije našlo (${String(missed.length)}):`);
    for (const row of missed) {
      console.log(`    "${row.ask}"`);
      console.log(`      traženo: ${row.expect}`);
      console.log(`      našlo:   ${row.where.join(', ') || '(ništa)'}`);
    }
  }
  console.log('');
}

try {
  await main();
  process.exit(0);
} catch (error) {
  console.error(error);
  process.exit(1);
}
