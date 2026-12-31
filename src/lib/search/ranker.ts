import type { Locale } from '@/lib/i18n/locales';
import type { SiteKey } from '@/lib/site';
import type { SearchDocument } from './documents';
import { englishStem, saysNothingInEnglish } from './english';
import { stemWord, tokens } from './serbian';
import { isGrammar, saysNothing, type Synonym } from './words';

/**
 * The search by words, in memory.
 *
 * A page is judged whole: every section of it is added up, because a reader
 * is sent to a page and not to a paragraph. Which paragraph the link opens
 * at is decided afterwards, on the page that won.
 *
 * How well a page answers a query is four things multiplied together:
 *
 *  - BM25F: how often the query's words are on the page, each field with
 *    its own weight, and every word worth more the rarer it is on the site.
 *  - Coverage: how much of the query the page answers at all. A page that
 *    says one of four words forty times is not an answer.
 *  - The best line: how closely one title, one question or one keyword of
 *    the page is the whole query.
 *  - A home page is a page about everything, so it counts a little less.
 *
 * A word also matches its other forms and the spellings near it, at less
 * than a full match, and the synonyms from the admin at less again.
 *
 * Round 13 added two rules for long questions and for topics without a
 * text: words that only stand in running text count less in a question that
 * tells a story, and a page without the word that decides is never handed
 * over as the answer.
 *
 * None of the numbers below was fitted to single questions. `ONLY_IN_TEXT`
 * gives the same result anywhere from 0.4 to 0.6; the others are the first
 * ones tried, and the measure is `pnpm search:eval`.
 */

/** What a word is worth by where it stands. */
const WEIGHT = {
  title: 5,
  keywords: 4,
  questions: 3,
  kind: 2,
  heading: 2,
  excerpt: 1.5,
  body: 1,
} as const;

/** How much a long field is held against the page: 0 not at all, 1 fully. */
const LENGTH = {
  title: 0.3,
  keywords: 0.3,
  questions: 0.4,
  kind: 0,
  heading: 0.5,
  excerpt: 0.4,
  body: 0.75,
} as const;

type Field = keyof typeof WEIGHT;
const FIELDS = Object.keys(WEIGHT) as Field[];

/** BM25's k1: the word's tenth appearance says little after the third. */
const SATURATION = 3;
const HOME_PAGE = 0.8;
const SYNONYM = 0.65;
/** A longer or shorter form of the word, and one that only starts like it. */
const SAME_ROOT = 0.55;
const SAME_START = 0.4;
/** The word with one letter wrong, and with two. */
const ONE_OFF = 0.6;
const TWO_OFF = 0.45;
/** One line of the page, its title or a question on it, says the whole query. */
const WHOLE = 0.8;
/** "80000", "100k". */
const AMOUNT = /^\d+k?$/;
/** What the year in the question weighs against its other words. */
const YEAR = 0.1;
/**
 * A question of more words than this tells a story, and most of its words
 * are the story: "my accountant will not count the drinks, says it is not
 * his job". The ones that name something are the ones the site also has in
 * a title, a question or a keyword; the others count this much.
 */
const A_STORY = 3;
const ONLY_IN_TEXT = 0.6;
/** How close a form has to be to the word that decides, to stand for it. */
const DECIDES = 0.5;
/**
 * The most a page can be said to answer when the word that decides is not on
 * it: under `SURE_FROM`, so it is offered as "Možda pomaže" and no more.
 */
export const NOT_THE_ANSWER = 0.44;
/** The most forms of one word that are followed. */
const FORMS = 8;
/** The same for a word still being typed, which can go many ways. */
const FORMS_WHILE_TYPING = 24;
/** Under this many letters a word is short, and a typo in it is judged strictly. */
const SHORT = 6;
/** A page this far below the best one is noise, and is not counted. */
const TAIL = 0.25;

/**
 * Pages that are never the answer unless they are what was asked for: the
 * newsletter, the legal texts and the contact page. They say a little about
 * everything, and so they used to close nearly every list.
 */
const SIDE_PAGES = /^\/(bilten|kontakt|pravno)(\/|#|$)/;
/** How much of the query one line of such a page has to say. */
const ASKED_FOR = 0.35;

export function onTheSide(path: string): boolean {
  return SIDE_PAGES.test(path.replace(/^\/en(?=\/|$)/, ''));
}

/**
 * The names a visitor would type when they actually want a home page.
 */
const BRAND_WORDS = new Set([
  'konfirs',
  'liro',
  'insights',
  'intelligence',
  'akademija',
  'akademiju',
  'pocetna',
  'pocetnu',
  'naslovna',
  'sajt',
  'apps',
  'business',
  'folio',
  'bridge',
]);

/** The words of a text that say something, as the index holds them. */
export function terms(text: string, locale: Locale): string[] {
  return tokens(text)
    .filter((word) => !(locale === 'en' ? saysNothingInEnglish(word) : saysNothing(word)))
    .map((word) => stemOf(word, locale))
    .filter((word) => word.length > 1);
}

function stemOf(word: string, locale: Locale): string {
  return locale === 'en' ? englishStem(word) : stemWord(word);
}

/** The words of a query that say something, each with how it was typed. */
function asTyped(query: string, locale: Locale): Map<string, string> {
  const out = new Map<string, string>();
  for (const word of tokens(query)) {
    for (const stem of terms(word, locale)) if (!out.has(stem)) out.set(stem, word);
  }
  return out;
}

/** One document, cut into words once and kept, because that is the slow part. */
export interface CutDocument {
  document: SearchDocument;
  fields: Record<Field, string[]>;
  /** The title, each question and each keyword, on their own. */
  lines: string[][];
  /** Every word of it as it is written, for "da li ste mislili". */
  written: Map<string, string>;
}

const LINE_ENDS = /\n|·|\?/;

export function cut(document: SearchDocument): CutDocument {
  const { locale } = document;
  const words = (text: string | undefined) => terms(text ?? '', locale);
  const lines = [
    document.title,
    ...(document.questions ?? '').split(LINE_ENDS),
    ...(document.keywords ?? '').split(LINE_ENDS),
  ]
    .map(words)
    .filter((line) => line.length > 0);

  const written = new Map<string, string>();
  for (const word of `${document.title} ${document.heading} ${document.keywords ?? ''} ${document.excerpt} ${document.body}`
    .toLocaleLowerCase('sr-RS')
    .split(/[^\p{L}\p{N}]+/u)) {
    if (word.length < 4) continue;
    const stem = stemOf(tokens(word).join(''), locale);
    if (!written.has(stem)) written.set(stem, word);
  }

  return {
    document,
    fields: {
      title: words(document.title),
      keywords: words(document.keywords),
      questions: words(document.questions),
      kind: words(document.kind),
      heading: words(document.heading),
      excerpt: words(document.excerpt),
      body: words(document.body),
    },
    lines,
    written,
  };
}

interface Section {
  document: SearchDocument;
  heading: Set<string>;
  body: Map<string, number>;
}

interface Page {
  /** The page itself, before any heading of it. */
  document: SearchDocument;
  sections: Section[];
  /** The words of its name, which no section has to repeat. */
  name: Set<string>;
  home: boolean;
  years: Set<number>;
}

interface Posting {
  page: number;
  /** The word on this page, over all fields, weighted and length-corrected. */
  weight: number;
}

export interface Index {
  locale: Locale;
  pages: Page[];
  postings: Map<string, Posting[]>;
  /** Lines by word, and what each line holds. */
  linesOf: Map<string, number[]>;
  lines: { page: number; total: number }[];
  synonyms: { from: string[]; to: string[][] }[];
  written: Map<string, string>;
  vocabulary: string[];
  /** The forms of a word already worked out. */
  near: Map<string, [string, number][]>;
  /** Every document of it by id, so a stale vector is never shown. */
  documents: Map<string, SearchDocument>;
}

/** Where a page is read, without the section. One page is one of these. */
export function pageKey(site: string, path: string): string {
  const clean = path.split('#')[0]?.replace(/\/+$/, '') ?? '';
  return `${site}:${clean === '' ? '/' : clean}`;
}

/** Everything of one language, ready to be asked. */
export function buildIndex(documents: CutDocument[], synonyms: Synonym[], locale: Locale): Index {
  const groups = new Map<string, CutDocument[]>();
  for (const one of documents) {
    const key = pageKey(one.document.site, one.document.path);
    const group = groups.get(key);
    if (group) group.push(one);
    else groups.set(key, [one]);
  }

  const pages: Page[] = [];
  const counted: { words: Record<Field, Map<string, number>>; length: Record<Field, number> }[] =
    [];
  const lines: Index['lines'] = [];
  const lineWords: Set<string>[] = [];
  const written = new Map<string, string>();
  const byId = new Map<string, SearchDocument>();

  for (const [key, group] of groups) {
    // The page's own row, and after it whatever else is read at its address:
    // its sections, or the deadlines of the calendar.
    const at = group.findIndex((one) => !one.document.path.includes('#'));
    const main = group[Math.max(0, at)]!;
    const words = Object.fromEntries(
      FIELDS.map((field) => [field, new Map<string, number>()]),
    ) as Record<Field, Map<string, number>>;
    const length = Object.fromEntries(FIELDS.map((field) => [field, 0])) as Record<Field, number>;
    const add = (field: Field, list: string[]) => {
      for (const word of list) words[field].set(word, (words[field].get(word) ?? 0) + 1);
      length[field] += list.length;
    };

    const page = pages.length;
    const sections: Section[] = [];
    for (const one of group) {
      byId.set(one.document.id, one.document);
      const own = one.document.title !== main.document.title;
      if (one === main) for (const field of FIELDS) add(field, one.fields[field]);
      else {
        // A row with a name of its own is named by it on the shared page.
        add('heading', own ? [...one.fields.title, ...one.fields.heading] : one.fields.heading);
        add('body', one.fields.body);
        const body = new Map<string, number>();
        for (const word of one.fields.body) body.set(word, (body.get(word) ?? 0) + 1);
        sections.push({
          document: one.document,
          heading: new Set(own ? one.fields.title : one.fields.heading),
          body,
        });
      }
      for (const line of one === main ? one.lines : own ? one.lines.slice(0, 1) : []) {
        lines.push({ page, total: 0 });
        lineWords.push(new Set(line));
      }
      for (const [stem, word] of one.written) if (!written.has(stem)) written.set(stem, word);
    }

    pages.push({
      document: main.document,
      sections,
      name: new Set([...main.fields.title, ...main.fields.keywords]),
      home: key.endsWith(':/') || key.endsWith(':/pocetna'),
      years: new Set(group.map((one) => one.document.year).filter((year) => year !== null)),
    });
    counted.push({ words, length });
  }

  const average = Object.fromEntries(
    FIELDS.map((field) => [
      field,
      counted.reduce((sum, one) => sum + one.length[field], 0) / Math.max(1, counted.length) || 1,
    ]),
  ) as Record<Field, number>;

  const postings = new Map<string, Posting[]>();
  counted.forEach(({ words, length }, page) => {
    const total = new Map<string, number>();
    for (const field of FIELDS) {
      const norm = 1 - LENGTH[field] + (LENGTH[field] * length[field]) / average[field];
      for (const [word, times] of words[field]) {
        total.set(word, (total.get(word) ?? 0) + (WEIGHT[field] * times) / norm);
      }
    }
    for (const [word, weight] of total) {
      const list = postings.get(word);
      if (list) list.push({ page, weight });
      else postings.set(word, [{ page, weight }]);
    }
  });

  const index: Index = {
    locale,
    pages,
    postings,
    linesOf: new Map(),
    lines,
    synonyms: synonyms
      .map((one) => ({
        from: terms(one.from, locale),
        to: one.to.map((phrase) => terms(phrase, locale)).filter((phrase) => phrase.length > 0),
      }))
      .filter((one) => one.from.length > 0 && one.to.length > 0),
    written,
    vocabulary: [...postings.keys()],
    near: new Map(),
    documents: byId,
  };

  lineWords.forEach((words, line) => {
    for (const word of words) {
      lines[line]!.total += rarity(index, word);
      const list = index.linesOf.get(word);
      if (list) list.push(line);
      else index.linesOf.set(word, [line]);
    }
  });

  return index;
}

/** How much a word tells pages apart: high for a rare one, near zero for a common one. */
function rarity(index: Index, word: string): number {
  return rarityOf(index, index.postings.get(word)?.length ?? 0);
}

function rarityOf(index: Index, pages: number): number {
  return Math.log(1 + (index.pages.length - pages + 0.5) / (pages + 0.5));
}

/** The worth of a word that is on one page alone. */
const rarest = (index: Index): number => rarityOf(index, 1);

/**
 * The forms of a word that the site has, and how close each one is.
 *
 * Longer and shorter forms of one root always count. A different spelling
 * is tried only for a word the site does not know at all, so a word that is
 * right is never corrected into another one, and a word with a digit in it
 * never is: one wrong character in a code is a different code.
 */
function formsOf(index: Index, word: string, typed: string): [string, number][] {
  const short = typed.length < SHORT;
  const key = short ? `${word} ${typed}` : word;
  const known = index.near.get(key);
  if (known) return known;

  const spelled = index.postings.has(word);
  const out: [string, number][] = spelled ? [[word, 1]] : [];
  if (!/\d/.test(word)) {
    for (const other of index.vocabulary) {
      if (other === word) continue;
      let same = 0;
      while (same < word.length && same < other.length && word[same] === other[same]) same += 1;
      let score = 0;
      if (
        same >= 4 &&
        same >= Math.min(word.length, other.length) &&
        Math.abs(word.length - other.length) <= 3
      ) {
        score = SAME_ROOT;
      } else if (same >= 6) score = SAME_START;
      if (!spelled && score !== SAME_ROOT && word.length >= 4 && same >= 1) {
        const allowed = word.length >= 8 ? 2 : 1;
        const away = distance(word, other, allowed);
        if (away <= allowed && (!short || couldBe(index, typed, other))) {
          score = Math.max(score, away === 1 ? ONE_OFF : TWO_OFF);
        }
      }
      if (score) out.push([other, score]);
    }
  }
  out.sort((one, two) => two[1] - one[1]);
  const kept = out.slice(0, FORMS);
  if (index.near.size > 5000) index.near.clear();
  index.near.set(key, kept);
  return kept;
}

/**
 * Whether a short word can be a slip of the finger for this one.
 *
 * Under six letters one letter more or less makes another word: "sarmu" is
 * not a mistyped "same". So a short word has to begin the same and be as
 * long, which a wrong letter and a swapped pair both are.
 */
function couldBe(index: Index, typed: string, other: string): boolean {
  const written = tokens(index.written.get(other) ?? other).join('');
  return (
    typed[0] === written[0] && typed.length === written.length && distance(typed, written, 1) === 1
  );
}

/** Every word that begins with these letters, the most used first. */
function beginningWith(index: Index, letters: string): [string, number][] {
  return index.vocabulary
    .filter((word) => word !== letters && word.startsWith(letters))
    .sort((one, two) => index.postings.get(two)!.length - index.postings.get(one)!.length)
    .slice(0, FORMS_WHILE_TYPING)
    .map((word) => [word, 0.7]);
}

/**
 * How many letters apart two words are, with two swapped neighbours as one
 * mistake. Stops as soon as the answer is "more than allowed".
 */
export function distance(one: string, two: string, allowed: number): number {
  if (Math.abs(one.length - two.length) > allowed) return allowed + 1;
  let before: number[] = [];
  let last = Array.from({ length: two.length + 1 }, (_, index) => index);
  for (let i = 1; i <= one.length; i += 1) {
    const row = [i];
    let least = i;
    for (let j = 1; j <= two.length; j += 1) {
      const same = one[i - 1] === two[j - 1];
      let cost = Math.min(last[j]! + 1, row[j - 1]! + 1, last[j - 1]! + (same ? 0 : 1));
      if (i > 1 && j > 1 && one[i - 1] === two[j - 2] && one[i - 2] === two[j - 1]) {
        cost = Math.min(cost, before[j - 2]! + 1);
      }
      row.push(cost);
      least = Math.min(least, cost);
    }
    if (least > allowed) return allowed + 1;
    before = last;
    last = row;
  }
  return last[two.length]!;
}

export interface RankFilter {
  sites?: readonly SiteKey[];
  kind?: string;
  /** Pages that say they are about another year are left out. */
  year?: number;
  /** The last word is still being typed. */
  typing?: boolean;
}

export interface Ranked {
  /** The section to open, or the page itself. */
  document: SearchDocument;
  page: SearchDocument;
  score: number;
  /** How much of the query the page answers, 0 to 1. */
  coverage: number;
}

export interface Ranking {
  results: Ranked[];
  counts: Record<string, number>;
}

/** The pages that answer a query, the best first. */
export function rank(index: Index, query: string, filter: RankFilter = {}): Ranking {
  const typed = asTyped(query, index.locale);
  const asked = [...typed.keys()];
  if (asked.length === 0 || index.pages.length === 0) return { results: [], counts: {} };

  const units = asked.map((word) => new Map(formsOf(index, word, typed.get(word)!)));
  if (filter.typing) {
    // The letters as typed, not their stem: half a word has no ending yet.
    const letters = tokens(query).at(-1) ?? '';
    const last = units.at(-1)!;
    if (letters.length >= 2) {
      for (const [word, score] of beginningWith(index, letters)) {
        last.set(word, Math.max(last.get(word) ?? 0, score));
      }
    }
  }
  for (const synonym of index.synonyms) {
    if (!synonym.from.every((word) => asked.includes(word))) continue;
    const unit = units[asked.indexOf(synonym.from[0]!)]!;
    for (const phrase of synonym.to) {
      const worth = SYNONYM / Math.sqrt(phrase.length);
      for (const word of phrase) {
        if (!index.postings.has(word)) continue;
        unit.set(word, Math.max(unit.get(word) ?? 0, worth));
      }
    }
  }

  // What each word of the query is worth. One the site does not know weighs
  // as much as the rarest one it does: it is most likely what the question
  // is about, and no page here says it.
  // The year is what the filter is for: a page that names none can still be
  // the answer, so not saying it costs a page little.
  // Nor a sum the reader typed about themselves, or a word of grammar, when
  // no page happens to have it.
  const saysLittle = (word: string) =>
    !index.postings.has(word) && (AMOUNT.test(word) || isGrammar(typed.get(word)!));
  const weightOf = asked.map((word) =>
    word === String(filter.year) || saysLittle(word) ? YEAR : 1,
  );
  const worth = units.map((unit, at) => {
    let best = 0;
    for (const [word, score] of unit) best = Math.max(best, rarity(index, word) * score);
    return (best || rarest(index)) * weightOf[at]!;
  });
  if (asked.length > A_STORY) {
    units.forEach((unit, at) => {
      const named = [...unit].some(([word, score]) => score >= DECIDES && index.linesOf.has(word));
      if (named || unit.size === 0) return;
      worth[at]! *= ONLY_IN_TEXT;
      weightOf[at]! *= ONLY_IN_TEXT;
    });
  }
  const sum = (list: number[]) => list.reduce((all, one) => all + one, 0) || 1;
  const total = sum(worth);
  // A word the site has nowhere is held against every page alike, so it says
  // how sure the answer is and nothing about which page is the better one.
  const known = sum(worth.filter((_, at) => units[at]!.size > 0));
  const decided = decidedOn(index, asked, typed, units, filter);

  const scores = new Map<number, { score: number; covered: number }>();
  units.forEach((unit, at) => {
    const best = new Map<number, number>();
    for (const [word, score] of unit) {
      const value = score * rarity(index, word) * weightOf[at]!;
      for (const { page, weight } of index.postings.get(word) ?? []) {
        const here = (value * weight) / (weight + SATURATION);
        if (here > (best.get(page) ?? 0)) best.set(page, here);
      }
    }
    for (const [page, value] of best) {
      const row = scores.get(page) ?? { score: 0, covered: 0 };
      row.score += value;
      row.covered += worth[at]!;
      scores.set(page, row);
    }
  });

  const lines = bestLines(index, units, worth, known);
  const wantsHome = tokens(query).some((word) => BRAND_WORDS.has(word));

  const found: { page: Page; score: number; coverage: number }[] = [];
  for (const [at, row] of scores) {
    const page = index.pages[at]!;
    if (filter.sites && !filter.sites.includes(page.document.site)) continue;
    if (filter.year && page.years.size > 0 && !page.years.has(filter.year)) continue;
    const coverage = decided(at)
      ? row.covered / total
      : Math.min(NOT_THE_ANSWER, row.covered / total);
    const said = lines.get(at);
    const whole = asked.length > 1 && (said?.recall ?? 0) > 0.95;
    if (onTheSide(page.document.path) && (said?.recall ?? 0) < ASKED_FOR) continue;
    const line = 1 + 1.2 * (said?.close ?? 0) + (whole ? WHOLE : 0);
    const home = page.home && !wantsHome ? HOME_PAGE : 1;
    found.push({
      page,
      coverage,
      score: row.score * (0.4 + (0.6 * row.covered) / known) * line * home,
    });
  }
  found.sort((one, two) => two.score - one.score);

  const least = (found[0]?.score ?? 0) * TAIL;
  const kept = found.filter((one) => one.score >= least);
  const counts: Record<string, number> = {};
  for (const { page } of kept) {
    counts[page.document.kind] = (counts[page.document.kind] ?? 0) + 1;
  }

  return {
    counts,
    results: kept
      .filter(({ page }) => !filter.kind || page.document.kind === filter.kind)
      .map(({ page, score, coverage }) => ({
        page: page.document,
        document: sectionFor(page, units, worth) ?? page.document,
        score,
        coverage,
      })),
  };
}

/**
 * Whether a page has the word that decides what the question is about.
 *
 * That is its rarest one: "bakšiš u kasi" is about bakšiš, and a page that
 * only has the till is about something else. A word the site has nowhere is
 * the rarest there is. Grammar, the year and a sum of money never decide.
 */
function decidedOn(
  index: Index,
  asked: string[],
  typed: Map<string, string>,
  units: Map<string, number>[],
  filter: RankFilter,
): (page: number) => boolean {
  const rare = asked.map((word) =>
    word === String(filter.year) || AMOUNT.test(word) || isGrammar(typed.get(word)!)
      ? 0
      : index.postings.has(word)
        ? rarity(index, word)
        : rarest(index),
  );
  const top = Math.max(...rare);
  if (top === 0) return () => true;
  const having = units.flatMap((unit, at) => {
    if (rare[at]! < top) return [];
    const pages = new Set<number>();
    for (const [word, score] of unit) {
      if (score < DECIDES) continue;
      for (const { page } of index.postings.get(word) ?? []) pages.add(page);
    }
    return [pages];
  });
  return (page) => having.every((pages) => pages.has(page));
}

/**
 * For every page, how closely its best line is the query, 0 to 1.
 *
 * Both ways at once: how much of the query the line says, and how much of
 * the line the query says. "Amortizacija" is all of the title Amortizacija
 * and a tenth of a long question that mentions it.
 */
function bestLines(
  index: Index,
  units: Map<string, number>[],
  worth: number[],
  total: number,
): Map<number, { close: number; recall: number }> {
  const said = new Map<number, number>();
  units.forEach((unit, at) => {
    const best = new Map<number, number>();
    for (const [word, score] of unit) {
      for (const line of index.linesOf.get(word) ?? []) {
        if (score > (best.get(line) ?? 0)) best.set(line, score);
      }
    }
    for (const [line, score] of best) said.set(line, (said.get(line) ?? 0) + score * worth[at]!);
  });

  const held = new Map<number, number>();
  const words = new Map<string, number>();
  for (const unit of units) {
    for (const [word, score] of unit) words.set(word, Math.max(words.get(word) ?? 0, score));
  }
  for (const [word, score] of words) {
    const value = score * rarity(index, word);
    for (const line of index.linesOf.get(word) ?? []) {
      held.set(line, (held.get(line) ?? 0) + value);
    }
  }

  const out = new Map<number, { close: number; recall: number }>();
  for (const [line, value] of said) {
    const { page, total: size } = index.lines[line]!;
    const recall = value / total;
    const precision = (held.get(line) ?? 0) / (size || 1);
    const both = recall + precision > 0 ? (2 * recall * precision) / (recall + precision) : 0;
    const row = out.get(page) ?? { close: 0, recall: 0 };
    row.close = Math.max(row.close, both);
    row.recall = Math.max(row.recall, recall);
    out.set(page, row);
  }
  return out;
}

/**
 * The section of a page to open, or null for its beginning.
 *
 * What the page's name already answers needs no section. If something of
 * the query is left, the link opens where most of it is said, a heading
 * before a paragraph, and that section has to say something the name does
 * not.
 */
function sectionFor(
  page: Page,
  units: Map<string, number>[],
  worth: number[],
): SearchDocument | null {
  if (page.sections.length === 0) return null;
  const named = units.map((unit) => [...unit.keys()].some((word) => page.name.has(word)));
  if (named.every(Boolean)) return null;

  let best: { document: SearchDocument; score: number } | null = null;
  for (const section of page.sections) {
    let score = 0;
    let adds = false;
    units.forEach((unit, at) => {
      let here = 0;
      for (const [word, close] of unit) {
        const times = section.body.get(word) ?? 0;
        const value = section.heading.has(word) ? 1.5 : times / (times + 1);
        here = Math.max(here, close * value);
      }
      if (here > 0 && !named[at]) adds = true;
      score += here * worth[at]!;
    });
    if (adds && score > (best?.score ?? 0)) best = { document: section.document, score };
  }
  return best?.document ?? null;
}

/**
 * The query with the words the site does not know put right, or null.
 *
 * Only a real correction is offered: the word is nowhere on the site, not
 * even as a longer or a shorter form of one that is, and exactly this other
 * spelling is close to it.
 */
export function correction(index: Index, query: string): string | null {
  let changed = false;
  const words = tokens(query).map((word) => {
    const stem = terms(word, index.locale)[0];
    if (!stem || stem.length < 4 || /\d/.test(stem)) return word;
    const [best] = formsOf(index, stem, word);
    if (!best || (best[1] !== ONE_OFF && best[1] !== TWO_OFF)) return word;
    const right = index.written.get(best[0]);
    if (!right) return word;
    // Apart only at the end it is another ending, and not a mistake.
    const plain = tokens(right).join('');
    if (word.startsWith(plain.slice(0, -1))) return word;
    changed = true;
    return right;
  });
  return changed ? words.join(' ') : null;
}
