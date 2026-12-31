import { getPayload } from 'payload';
import type { Payload } from 'payload';
import config from '@payload-config';
import fixture from '../fixtures/search-eval.json';
import strangersFixture from '../fixtures/search-eval-strangers.json';
import strangers2Fixture from '../fixtures/search-eval-strangers-2.json';
import holdoutFixture from '../fixtures/search-eval-holdout.json';
import englishFixture from '../fixtures/search-eval.en.json';
import { search as lexical } from '../src/lib/search/query';
import { hybridSearch, semantic } from '../src/lib/search/hybrid';
import { clashWith } from '../src/lib/search/eval-guard';
import { embeddingsConfigured, warmQueries } from '../src/lib/search/embed';
import { indexStatus } from '../src/lib/search/store';
import { ANSWERS_FROM, SURE_FROM } from '../src/lib/search/query';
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
 * Four sets, each with its own number, because they mean different things.
 *
 *  - Razvojni: `fixtures/search-eval.json`. The search is tuned against it,
 *    so it says how good the tuning is.
 *  - Pitanja sa strane: `fixtures/search-eval-strangers.json`, written by
 *    somebody who had never seen the site. They have been read since, so they
 *    are not a control set, but they say how a stranger's words do.
 *    `search-eval-strangers-2.json` is a second set of the same kind, with
 *    many more topics that have no text here, and questions that are not
 *    about this firm at all (`offTopic`).
 *  - Kontrolni: `fixtures/search-eval-holdout.json`. Veljko's own questions,
 *    never tuned against, so it says how good the search is.
 *  - Provere: the questions from the admin and from the pages' own "Pitanja
 *    na koja odgovara". A page is supposed to be found by the question
 *    written on it, so these are checks and not a measure, and they are
 *    never added to either number.
 *
 * Each question carries one or more acceptable answers, written `site:path`, best first:
 * several pages can be a fair answer to one question, and five hosts each
 * have a `/pocetna`, so the host is part of the answer and not a detail.
 *
 * A question whose pages are all still unpublished is not a miss: it is
 * reported as "strana nije objavljena" and left out of the scores, so a
 * question written ahead of its page does not read as a failure.
 *
 *   pnpm search:eval                 everything
 *   pnpm search:eval --lexical       the lexical half alone, as CI runs it
 *   pnpm search:eval --gate 80       fail under this hit@3 on the dev set, as CI runs it
 *   pnpm search:eval --en            the English set against English content
 */

type Set4 = 'dev' | 'strangers' | 'strangers2' | 'holdout' | 'checks';

interface Question {
  ask: string;
  set: Set4;
  /** Acceptable answers as `site:path`, best first. */
  expect: string[];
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

function questionsIn(set: Fixture, name: Set4): Question[] {
  return set.questions.map((row) => ({
    ask: row.ask,
    set: name,
    expect: row.expect,
    group: typeof row.from === 'string' && row.from ? row.from : 'prvi skup',
  }));
}

/** The ones added in the admin, which are checks like the pages' own. */
async function fromAdmin(payload: Payload, site: SiteKey): Promise<Question[]> {
  const out: Question[] = [];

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
    out.push({ ask: row.ask, set: 'checks', expect: [where], group: 'iz admina' });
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
        set: 'checks',
        expect: [key(one.site, one.path)],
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

  const inIndex = await indexStatus(payload);
  const haveVectors = !only && embeddingsConfigured() && (await vectorsReady(payload));

  console.log('');
  console.log(`  Strana u pretrazi po rečima: ${String(inIndex?.pages ?? 0)}`);
  console.log(`  Semantički (bge-m3 + pgvector): ${haveVectors ? 'da' : 'ne'}`);

  const content = await fromContent(payload, locale);
  const live = content.pages;
  const measured = [
    ...questionsIn(set, 'dev'),
    ...(english ? [] : questionsIn(strangersFixture as Fixture, 'strangers')),
    ...(english ? [] : questionsIn(strangers2Fixture as Fixture, 'strangers2')),
    ...(english ? [] : questionsIn(holdoutFixture as Fixture, 'holdout')),
  ];
  const all = [
    ...measured,
    ...(english ? [] : await fromAdmin(payload, site)),
    ...content.questions,
  ];
  const asked = (name: Set4) => questions.filter((one) => one.set === name).length;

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
  console.log(`  Razvojni skup: ${String(asked('dev'))} pitanja`);
  if (!english) {
    console.log(`  Pitanja sa strane: ${String(asked('strangers'))} pitanja`);
    console.log(`  Pitanja sa strane, drugi skup: ${String(asked('strangers2'))} pitanja`);
    const holdout = (holdoutFixture as Fixture).questions.length;
    console.log(
      holdout
        ? `  Kontrolni skup: ${String(holdout)} pitanja`
        : '  Kontrolni skup: 0 pitanja, čeka Veljka',
    );
  }
  console.log(`  Provere sa strana i iz admina: ${String(asked('checks'))}`);
  console.log(`  Svako pitanje u ${String(forms.length)} oblika`);
  if (waiting.length) {
    console.log(`  Van ocene, strana nije objavljena: ${String(waiting.length)}`);
  }
  console.log('');

  type Scores = Map<Variant, Score>;
  const board = (): Scores => new Map(forms.map((variant) => [variant, blank()]));
  const boards = Object.fromEntries(
    (['dev', 'strangers', 'strangers2', 'holdout', 'checks'] as const).map((name) => [
      name,
      { words: board(), meaning: board(), both: board() },
    ]),
  ) as Record<Set4, { words: Scores; meaning: Scores; both: Scores }>;

  if (haveVectors) {
    const every = questions.flatMap((one) =>
      one.set === 'checks' ? [one.ask] : forms.map((form) => variantsOf(one.ask)[form]),
    );
    await warmQueries(every);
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

  // Both sides of the line under which the page says "Nemamo tekst baš o
  // tome": the good answers it would hide and the missing topics it catches.
  const goodAnswers: number[] = [];
  const gapAnswers: number[] = [];

  const empties: string[] = [];
  const missedChecks: string[] = [];
  const missed: { set: Set4; ask: string; variant: Variant; expect: string[]; where: string[] }[] =
    [];
  const started = Date.now();
  const latencies: number[] = [];

  /*
   * Eight at a time: the questions do not depend on each other, and one
   * after another they take minutes. The speed is measured separately,
   * one query at a time, because that is how a visitor asks.
   */
  const measure = async (question: Question) => {
    const { words, meaning, both } = boards[question.set];
    const forms6 = variantsOf(question.ask);
    // A check is asked as it is written: it is a yes or a no, not a measure.
    for (const variant of question.set === 'checks' ? (['original'] as const) : forms) {
      const ask = forms6[variant];

      const lex = await lexical(payload, ask, { site, locale, limit: AT, suggest: false });
      const lexRank = rankOf(lex.hits, question.expect);
      record(words.get(variant) as Score, lexRank, lex.hits.length);
      if (question.set === 'dev') {
        record(groupOf(question.group).words, lexRank, lex.hits.length);
      }
      if (lex.hits.length === 0) empties.push(`${ask}  (${variant})`);

      if (haveVectors) {
        const sem = await semantic(payload, ask, { site, locale }, AT);
        record(meaning.get(variant) as Score, rankOf(sem, question.expect), sem.length);
      }

      const answer = haveVectors
        ? await hybridSearch(payload, ask, { site, locale, limit: AT })
        : { hits: lex.hits };
      const rank = rankOf(answer.hits, question.expect);
      if (question.set !== 'checks' && rank >= 1 && rank <= 3) {
        goodAnswers.push(lex.coverage);
      }
      if (question.set === 'checks' && (rank === 0 || rank > 3)) {
        missedChecks.push(
          `${question.expect[0] ?? ''}  "${ask}"  ${rank ? `mesto ${String(rank)}` : 'nije među prvih deset'}`,
        );
      }
      record(both.get(variant) as Score, rank, answer.hits.length);
      if (question.set === 'dev') {
        record(groupOf(question.group).both, rank, answer.hits.length);
      }

      if (variant === 'original' && rank === 0) {
        missed.push({
          set: question.set,
          ask,
          variant,
          expect: question.expect,
          where: answer.hits.slice(0, 3).map((hit) => key(hit.site, hit.path)),
        });
      }
    }
  };
  for (let start = 0; start < questions.length; start += 8) {
    await Promise.all(questions.slice(start, start + 8).map(measure));
  }
  for (const question of questions.slice(0, 40)) {
    const at = Date.now();
    await lexical(payload, question.ask, { site, locale, limit: AT, suggest: false });
    latencies.push(Date.now() - at);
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

  const show = (name: string, scores: Scores) => {
    if (total(scores).asked === 0) return;
    console.log(`  ${name}`);
    console.log(`  ${HEAD}`);
    console.log(`  ${row('ukupno', total(scores))}`);
    for (const variant of forms) {
      console.log(`  ${row(`  ${variant}`, scores.get(variant) as Score)}`);
    }
    console.log('');
  };

  for (const [name, title] of [
    ['dev', 'Razvojni skup'],
    ['strangers', 'Pitanja sa strane'],
    ['strangers2', 'Pitanja sa strane, drugi skup'],
    ['holdout', 'Kontrolni skup'],
  ] as const) {
    const { words, meaning, both } = boards[name];
    show(`${title}: samo reči (leksički)`, words);
    if (haveVectors) {
      show(`${title}: samo smisao (semantički)`, meaning);
      show(`${title}: oba zajedno (hibridno)`, both);
    }
  }

  const checks = total(boards.checks.both);
  if (checks.asked) {
    console.log(
      `  Provere: ${String(checks.hit3)} od ${String(checks.asked)} strana nađeno među prva tri po pitanju koje na njima piše.\n`,
    );
  }

  const lost = missedChecks.slice(0, 20);
  if (lost.length) {
    console.log(`  Strane koje se ne nađu ni po svom pitanju (${String(missedChecks.length)}):`);
    for (const one of lost) console.log(`    ${one}`);
    console.log('');
  }

  // A page whose own question is nearly one of ours is found because of
  // that. Veljko may write it; the number then has to be read with it.
  const evalAsks = measured.map((one) => one.ask);
  const close = content.questions
    .map((one) => ({ one, clash: clashWith(one.ask, evalAsks) }))
    .filter((row) => row.clash !== null);
  if (close.length) {
    console.log(
      `  Strane čije je pitanje skoro isto kao pitanje iz merenja (${String(close.length)}):`,
    );
    for (const { one, clash } of close) {
      console.log(`    ${one.expect[0] ?? ''}  "${one.ask}"  ~  "${clash?.evalQuestion ?? ''}"`);
    }
    console.log('');
  }

  if (empties.length) {
    console.log(`  Upiti bez ijednog rezultata (${String(empties.length)}):`);
    for (const one of empties.slice(0, 20)) console.log(`    ${one}`);
    console.log('');
  }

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

  const gaps = [
    ...(set.gaps ?? []),
    ...(english ? [] : [...strangersFixture.gaps, ...strangers2Fixture.gaps]),
  ];
  if (gaps.length) {
    console.log(`  Teme koje fale (${String(gaps.length)}):`);
    for (const gap of gaps) {
      const found = await lexical(payload, gap.ask, { site, locale, limit: 1, suggest: false });
      gapAnswers.push(found.coverage);
      console.log(`    "${gap.ask}"`);
      console.log(`      ${gap.missing}`);
    }
    console.log('');
  }

  // What the page says over a topic nobody here has written about: that
  // there is no text, that this may help, or, wrongly, nothing at all.
  const verdict = async (title: string, asks: string[], language: Locale) => {
    const sure: string[] = [];
    let none = 0;
    let may = 0;
    for (const ask of asks) {
      const found = await lexical(payload, ask, {
        site,
        locale: language,
        limit: 1,
        suggest: false,
      });
      if (found.coverage < ANSWERS_FROM) none += 1;
      else if (found.coverage < SURE_FROM) may += 1;
      else sure.push(`"${ask}"  ->  ${found.hits[0]?.site ?? ''}:${found.hits[0]?.path ?? ''}`);
    }
    console.log(
      `  ${title} (${String(asks.length)}): „Nemamo tekst” ${String(none)}, „Možda pomaže” ${String(may)}, izgleda kao odgovor ${String(sure.length)}`,
    );
    for (const one of sure) console.log(`    ${one}`);
    console.log('');
  };
  await verdict(
    'Teme bez teksta',
    gaps.map((one) => one.ask),
    locale,
  );
  if (!english) await verdict('Pitanja koja nisu za nas', strangers2Fixture.offTopic, locale);

  const below = (list: number[], at: number) => list.filter((one) => one < at).length;
  console.log('  Ispod kog praga piše „Nemamo tekst baš o tome”:');
  for (const at of [ANSWERS_FROM, 0.35, 0.45, 0.6, 0.75]) {
    console.log(
      `    ${at.toFixed(2)}  krije ${String(below(goodAnswers, at))} od ${String(goodAnswers.length)} dobrih odgovora, hvata ${String(below(gapAnswers, at))} od ${String(gapAnswers.length)} tema koje fale`,
    );
  }
  console.log('');

  latencies.sort((a, b) => a - b);
  const p95 = latencies[Math.floor(latencies.length * 0.95)] ?? 0;
  console.log(
    `  Brzina leksičkog upita: mediana ${String(latencies[Math.floor(latencies.length / 2)] ?? 0)} ms, p95 ${String(p95)} ms`,
  );
  console.log(`  Ukupno trajanje: ${((Date.now() - started) / 1000).toFixed(1)} s\n`);

  // Never the control set's own misses: reading them is tuning against them.
  const readable = missed.filter((one) => one.set !== 'holdout' && one.set !== 'checks');
  if (readable.length) {
    console.log(`  Dvadeset najgorih promašaja (od ${String(readable.length)}):`);
    for (const one of readable.slice(0, 20)) {
      console.log(`    "${one.ask}"`);
      console.log(`      traženo: ${one.expect.join(' ili ')}`);
      console.log(`      našlo:   ${one.where.join(', ') || '(ništa)'}`);
    }
    console.log('');
  }

  if (gate !== null && Number.isFinite(gate)) {
    const scored = total(haveVectors ? boards.dev.both : boards.dev.words);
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
