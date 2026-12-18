import { getPayload } from 'payload';
import type { Payload } from 'payload';
import config from '@payload-config';
import fixture from '../fixtures/search-eval.json';
import { search as lexical } from '../src/lib/search/query';
import { hybridSearch, semantic } from '../src/lib/search/hybrid';
import { embeddingsConfigured } from '../src/lib/search/embed';
import { meiliConfigured } from '../src/lib/search/meili';
import { vectorsReady } from '../src/lib/search/vectors';
import { VARIANTS, variantsOf, type Variant } from '../src/lib/search/variants';
import type { Locale } from '../src/lib/i18n/locales';
import type { SiteKey } from '../src/lib/site';

/**
 * `pnpm search:eval` — does the search find the right thing?
 *
 * Four numbers per way of searching, because one of them always flatters.
 *
 *  - hit@1: the right page is the first result.
 *  - hit@3: it is on the first screen. This is the one that is promised,
 *    because a search page shows several and a reader scans them.
 *  - MRR: how far down it was, averaged, so a search that moves an answer
 *    from third to first shows the improvement that hit@3 hides.
 *  - the share of questions that found nothing at all, which is the one
 *    failure a reader cannot work around.
 *
 * Each question is asked six ways: as written, without diacritics, with
 * typos, in cyrillic, in another case ending, and as somebody would say it
 * out loud. Each way is scored on its own, so a healthy average cannot be
 * hiding a kind of question that never works.
 *
 * The questions come from `fixtures/search-eval.json` and from the admin
 * collection, where Veljko adds the ones he actually hears.
 *
 *   pnpm search:eval                 everything
 *   pnpm search:eval --lexical       the lexical half alone, as CI runs it
 *   pnpm search:eval --gate 80       fail under this hit@3, as CI runs it
 */

interface Question {
  ask: string;
  expect: string;
  from: 'fixture' | 'admin';
}

interface Score {
  asked: number;
  hit1: number;
  hit3: number;
  reciprocal: number;
  empty: number;
}

const AT = 10;

function blank(): Score {
  return { asked: 0, hit1: 0, hit3: 0, reciprocal: 0, empty: 0 };
}

function same(path: string, expected: string): boolean {
  // A hit opens at a section anchor; the page is what is being scored.
  const clean = (value: string) => value.split('#')[0]?.replace(/\/+$/, '').toLowerCase() ?? '';
  return clean(path) === clean(expected);
}

/** Where in the list the right page was, counting from one. Zero is nowhere. */
function rankOf(paths: string[], expected: string): number {
  const at = paths.findIndex((path) => same(path, expected));
  return at < 0 ? 0 : at + 1;
}

function record(score: Score, rank: number, found: number): void {
  score.asked += 1;
  if (found === 0) score.empty += 1;
  if (rank === 1) score.hit1 += 1;
  if (rank >= 1 && rank <= 3) score.hit3 += 1;
  if (rank >= 1) score.reciprocal += 1 / rank;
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

function row(name: string, score: Score): string {
  const share = (count: number) => `${((count / Math.max(1, score.asked)) * 100).toFixed(1)} %`;
  const mrr = (score.reciprocal / Math.max(1, score.asked)).toFixed(3);
  return [
    name.padEnd(14),
    share(score.hit1).padStart(8),
    share(score.hit3).padStart(8),
    mrr.padStart(7),
    share(score.empty).padStart(8),
    String(score.asked).padStart(6),
  ].join('  ');
}

const HEAD = ['', 'hit@1', 'hit@3', 'MRR', 'bez ičega', 'pitanja']
  .map((one, index) => (index === 0 ? one.padEnd(14) : one.padStart(index === 5 ? 6 : 8)))
  .join('  ');

async function main(): Promise<void> {
  const site = fixture.site as SiteKey;
  const locale = fixture.locale as Locale;
  const payload = await getPayload({ config });

  // `payload run` does not always pass arguments through, so both the flag
  // and the environment are read, and the environment is what CI sets.
  const only = process.argv.includes('--lexical') || process.env.SEARCH_EVAL_LEXICAL === '1';
  const gateAt = process.argv.indexOf('--gate');
  const gate =
    gateAt >= 0
      ? Number(process.argv[gateAt + 1])
      : process.env.SEARCH_EVAL_GATE
        ? Number(process.env.SEARCH_EVAL_GATE)
        : null;

  const haveWords = meiliConfigured();
  const haveVectors = !only && embeddingsConfigured() && (await vectorsReady(payload));

  console.log('');
  console.log(`  Leksički (Meilisearch): ${haveWords ? 'da' : 'ne, pa je to baza'}`);
  console.log(`  Semantički (bge-m3 + pgvector): ${haveVectors ? 'da' : 'ne'}`);

  const questions = await questionsFrom(payload, site);
  console.log(`  Pitanja: ${String(questions.length)}, puta ${String(VARIANTS.length)} oblika\n`);

  const words = new Map<Variant, Score>();
  const meaning = new Map<Variant, Score>();
  const both = new Map<Variant, Score>();
  for (const variant of VARIANTS) {
    words.set(variant, blank());
    meaning.set(variant, blank());
    both.set(variant, blank());
  }

  const missed: { ask: string; variant: Variant; expect: string; where: string[] }[] = [];
  const started = Date.now();
  const latencies: number[] = [];

  for (const question of questions) {
    const forms = variantsOf(question.ask);
    for (const variant of VARIANTS) {
      const ask = forms[variant];

      const at = Date.now();
      const lex = await lexical(payload, ask, { site, locale, limit: AT, suggest: false });
      latencies.push(Date.now() - at);
      record(
        words.get(variant) as Score,
        rankOf(
          lex.hits.map((hit) => hit.path),
          question.expect,
        ),
        lex.hits.length,
      );

      if (haveVectors) {
        const sem = await semantic(payload, ask, { site, locale }, AT);
        record(
          meaning.get(variant) as Score,
          rankOf(
            sem.map((hit) => hit.path),
            question.expect,
          ),
          sem.length,
        );
      }

      const all = haveVectors
        ? await hybridSearch(payload, ask, { site, locale, limit: AT })
        : { hits: lex.hits };
      const rank = rankOf(
        all.hits.map((hit) => hit.path),
        question.expect,
      );
      record(both.get(variant) as Score, rank, all.hits.length);

      if (variant === 'original' && rank === 0) {
        missed.push({
          ask,
          variant,
          expect: question.expect,
          where: all.hits.slice(0, 3).map((hit) => hit.path),
        });
      }
    }
  }

  const total = (scores: Map<Variant, Score>): Score => {
    const sum = blank();
    for (const score of scores.values()) {
      sum.asked += score.asked;
      sum.hit1 += score.hit1;
      sum.hit3 += score.hit3;
      sum.reciprocal += score.reciprocal;
      sum.empty += score.empty;
    }
    return sum;
  };

  const show = (name: string, scores: Map<Variant, Score>) => {
    console.log(`  ${name}`);
    console.log(`  ${HEAD}`);
    console.log(`  ${row('ukupno', total(scores))}`);
    for (const variant of VARIANTS) {
      console.log(`  ${row(`  ${variant}`, scores.get(variant) as Score)}`);
    }
    console.log('');
  };

  show('Samo reči (leksički, sa obradom jezika)', words);
  if (haveVectors) show('Samo smisao (semantički)', meaning);
  show(haveVectors ? 'Oba zajedno (hibridno)' : 'Ukupno', both);

  latencies.sort((a, b) => a - b);
  const p95 = latencies[Math.floor(latencies.length * 0.95)] ?? 0;
  console.log(
    `  Brzina leksičkog upita: mediana ${String(latencies[Math.floor(latencies.length / 2)] ?? 0)} ms, p95 ${String(p95)} ms`,
  );
  console.log(`  Ukupno trajanje: ${((Date.now() - started) / 1000).toFixed(1)} s\n`);

  if (missed.length) {
    console.log(`  Dvadeset najgorih promašaja (od ${String(missed.length)}):`);
    for (const one of missed.slice(0, 20)) {
      console.log(`    "${one.ask}"`);
      console.log(`      traženo: ${one.expect}`);
      console.log(`      našlo:   ${one.where.join(', ') || '(ništa)'}`);
    }
    console.log('');
  }

  if (gate !== null && Number.isFinite(gate)) {
    const scored = total(only ? words : both);
    const hit3 = (scored.hit3 / Math.max(1, scored.asked)) * 100;
    if (hit3 < gate) {
      console.error(
        `  hit@3 je ${hit3.toFixed(1)} %, a prag je ${String(gate)} %. Pretraga ne prolazi.\n`,
      );
      process.exit(1);
    }
    console.log(`  hit@3 ${hit3.toFixed(1)} % je iznad praga od ${String(gate)} %.\n`);
  }
}

try {
  await main();
  process.exit(0);
} catch (error) {
  console.error(error);
  process.exit(1);
}
