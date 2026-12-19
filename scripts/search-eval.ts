import { getPayload } from 'payload';
import type { Payload } from 'payload';
import config from '@payload-config';
import fixture from '../fixtures/search-eval.json';
import englishFixture from '../fixtures/search-eval.en.json';
import { search as lexical } from '../src/lib/search/query';
import { hybridSearch, semantic } from '../src/lib/search/hybrid';
import { embeddingsConfigured } from '../src/lib/search/embed';
import { meiliConfigured } from '../src/lib/search/meili';
import { vectorsReady } from '../src/lib/search/vectors';
import { VARIANTS, variantsOf, type Variant } from '../src/lib/search/variants';
import { buildDocuments } from '../src/lib/search/documents';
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
 * collection, where Veljko adds the ones he actually hears. Each question
 * carries one or more acceptable answers, written `site:path`, best first:
 * several pages can be a fair answer to one question, and five hosts each
 * have a `/pocetna`, so the host is part of the answer and not a detail.
 *
 * A question whose pages are all still unpublished is not a miss: it is
 * reported as "strana nije objavljena" and left out of the scores, so a
 * question written ahead of its page does not read as a failure.
 *
 *   pnpm search:eval                 everything
 *   pnpm search:eval --lexical       the lexical half alone, as CI runs it
 *   pnpm search:eval --gate 80       fail under this hit@3, as CI runs it
 *   pnpm search:eval --en            the English set against English content
 */

interface Question {
  ask: string;
  /** Acceptable answers as `site:path`, best first. */
  expect: string[];
  from: 'fixture' | 'admin';
  /** Which set it came with, so the new questions can be read on their own. */
  group: string;
}

interface Score {
  asked: number;
  hit1: number;
  hit3: number;
  reciprocal: number;
  empty: number;
}

const AT = 10;

interface Fixture {
  note: string;
  site: string;
  locale: string;
  questions: { ask: string; expect: string[]; from?: string }[];
  gaps?: { ask: string; missing: string }[];
}

function blank(): Score {
  return { asked: 0, hit1: 0, hit3: 0, reciprocal: 0, empty: 0 };
}

/** `site:/path`, without the anchor and without a trailing slash. */
function key(site: string, path: string): string {
  const clean = path.split('#')[0]?.replace(/\/+$/, '').toLowerCase() ?? '';
  return `${site}:${clean === '' ? '/' : clean}`;
}

/** One acceptable answer, as written in the fixture, in the same shape. */
function wanted(expected: string): string {
  const at = expected.indexOf(':');
  if (at < 0) return key('www', expected);
  return key(expected.slice(0, at), expected.slice(at + 1));
}

/**
 * Where in the list the first acceptable answer was, counting from one.
 * Zero is nowhere.
 *
 * Any of the expected pages counts, because several can be a fair answer:
 * the calculator and the term it explains both answer "šta je test
 * samostalnosti". MRR is then the rank of the first one found, which is
 * what a reader experiences.
 */
function rankOf(hits: { site: string; path: string }[], expected: string[]): number {
  const accept = new Set(expected.map(wanted));
  const at = hits.findIndex((hit) => accept.has(key(hit.site, hit.path)));
  return at < 0 ? 0 : at + 1;
}

function record(score: Score, rank: number, found: number): void {
  score.asked += 1;
  if (found === 0) score.empty += 1;
  if (rank === 1) score.hit1 += 1;
  if (rank >= 1 && rank <= 3) score.hit3 += 1;
  if (rank >= 1) score.reciprocal += 1 / rank;
}

async function questionsFrom(payload: Payload, site: SiteKey, set: Fixture): Promise<Question[]> {
  const out: Question[] = set.questions.map((row) => ({
    ask: row.ask,
    expect: row.expect,
    from: 'fixture' as const,
    group: typeof row.from === 'string' && row.from ? row.from : 'prvi skup',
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

  for (const row of (found?.docs ?? []) as { ask?: unknown; expect?: unknown; site?: unknown }[]) {
    if (typeof row.ask !== 'string' || typeof row.expect !== 'string') continue;
    // The admin field is one path; the host it belongs to is the row's site.
    const where = row.expect.includes(':')
      ? row.expect
      : `${String(row.site ?? site)}:${row.expect}`;
    out.push({ ask: row.ask, expect: [where], from: 'admin', group: 'iz admina' });
  }
  return out;
}

/**
 * What the index holds: every page as `site:/path`, and every question an
 * editor wrote under "Pretraga i veze".
 *
 * The pages decide whether a question is a miss or is simply waiting for
 * its page: a question about Opšta pravila poslovanja cannot be answered
 * while that page is a draft, and counting it as a failure would say the
 * search is worse than it is.
 *
 * The questions are the other half of the bargain in SEARCH-WORK §6: an
 * editor who writes "Pitanja na koja odgovara" is writing a test, and this
 * is where it is run. Nobody has to copy it into the fixture.
 */
async function fromContent(
  payload: Payload,
  locale: Locale,
): Promise<{ pages: Set<string>; questions: Question[] }> {
  const documents = await buildDocuments(payload);
  const pages = new Set<string>();
  const questions: Question[] = [];

  for (const one of documents) {
    pages.add(key(one.site, one.path));
    if (one.locale !== locale || !one.questions) continue;
    for (const ask of one.questions.split('\u00b7')) {
      const text = ask.trim();
      if (text.length < 6) continue;
      questions.push({
        ask: text,
        expect: [key(one.site, one.path)],
        from: 'admin',
        group: 'iz sadržaja',
      });
    }
  }
  return { pages, questions };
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
  const english = process.argv.includes('--en') || process.env.SEARCH_EVAL_EN === '1';
  const set = (english ? englishFixture : fixture) as Fixture;
  const site = set.site as SiteKey;
  const locale = set.locale as Locale;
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

  const content = await fromContent(payload, locale);
  const live = content.pages;
  const all = [...(await questionsFrom(payload, site, set)), ...content.questions];

  // A question whose every answer is still a draft is set aside, not failed.
  const waiting = all.filter((one) => !one.expect.some((where) => live.has(wanted(where))));
  const questions = all.filter((one) => one.expect.some((where) => live.has(wanted(where))));

  /*
   * Which forms of a question are worth asking in this language.
   *
   * Cyrillic is one of the six because a Serbian reader types either
   * script. Transliterating an English sentence into Cyrillic is not a
   * thing anybody does, and scoring it dragged the English average down by
   * a sixth for no reason anyone could act on.
   */
  const forms = VARIANTS.filter((one) => !(english && one === 'cirilica'));

  console.log(`  Skup: ${english ? 'engleski' : 'srpski'}, jezik ${locale}`);
  console.log(`  Pitanja: ${String(questions.length)}, puta ${String(forms.length)} oblika`);
  if (waiting.length) {
    console.log(`  Van ocene, strana nije objavljena: ${String(waiting.length)}`);
  }
  console.log('');

  const words = new Map<Variant, Score>();
  const meaning = new Map<Variant, Score>();
  const both = new Map<Variant, Score>();
  for (const variant of forms) {
    words.set(variant, blank());
    meaning.set(variant, blank());
    both.set(variant, blank());
  }

  // The same numbers per set of questions, because an average over both
  // hides the one that is new and therefore the one being judged.
  const byGroup = new Map<string, { words: Score; both: Score }>();
  const groupOf = (name: string) => {
    const found = byGroup.get(name);
    if (found) return found;
    const made = { words: blank(), both: blank() };
    byGroup.set(name, made);
    return made;
  };

  const missed: { ask: string; variant: Variant; expect: string[]; where: string[] }[] = [];
  const started = Date.now();
  const latencies: number[] = [];

  for (const question of questions) {
    const asked = variantsOf(question.ask);
    for (const variant of forms) {
      const ask = asked[variant];

      const at = Date.now();
      const lex = await lexical(payload, ask, { site, locale, limit: AT, suggest: false });
      latencies.push(Date.now() - at);
      const lexRank = rankOf(lex.hits, question.expect);
      record(words.get(variant) as Score, lexRank, lex.hits.length);
      record(groupOf(question.group).words, lexRank, lex.hits.length);

      if (haveVectors) {
        const sem = await semantic(payload, ask, { site, locale }, AT);
        record(meaning.get(variant) as Score, rankOf(sem, question.expect), sem.length);
      }

      const answer = haveVectors
        ? await hybridSearch(payload, ask, { site, locale, limit: AT })
        : { hits: lex.hits };
      const rank = rankOf(answer.hits, question.expect);
      record(both.get(variant) as Score, rank, answer.hits.length);
      record(groupOf(question.group).both, rank, answer.hits.length);

      if (variant === 'original' && rank === 0) {
        missed.push({
          ask,
          variant,
          expect: question.expect,
          where: answer.hits.slice(0, 3).map((hit) => key(hit.site, hit.path)),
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
    for (const variant of forms) {
      console.log(`  ${row(`  ${variant}`, scores.get(variant) as Score)}`);
    }
    console.log('');
  };

  show('Samo reči (leksički, sa obradom jezika)', words);
  if (haveVectors) show('Samo smisao (semantički)', meaning);
  show(haveVectors ? 'Oba zajedno (hibridno)' : 'Ukupno', both);

  if (byGroup.size > 1) {
    console.log('  Po skupovima pitanja');
    console.log(`  ${HEAD}`);
    for (const [name, scores] of [...byGroup].sort()) {
      console.log(`  ${row(name, only ? scores.words : scores.both)}`);
    }
    console.log('');
  }

  if (waiting.length) {
    console.log(
      `  Strana nije objavljena, pa pitanje ne ulazi u ocenu (${String(waiting.length)}):`,
    );
    for (const one of waiting) {
      console.log(`    "${one.ask}"  ->  ${one.expect.join(' ili ')}`);
    }
    console.log('');
  }

  if (set.gaps?.length) {
    console.log(`  Teme koje fale (${String(set.gaps.length)}):`);
    for (const gap of set.gaps) {
      console.log(`    "${gap.ask}"`);
      console.log(`      ${gap.missing}`);
    }
    console.log('');
  }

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
      console.log(`      traženo: ${one.expect.join(' ili ')}`);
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
