import { offeredOnly } from '@/lib/academy/samples';
import type { Payload } from 'payload';
import type { AccessLevel } from '@/lib/access';
import type { Locale } from '@/lib/i18n/locales';
import { serves } from '@/lib/routes';
import { SITE_KEYS, type SiteKey } from '@/lib/site';
import { KINDS, SOURCES, documentId, pathOf } from './documents';
import { correction, pageKey, rank, type Ranked, type RankFilter } from './ranker';
import { fold, tokens, yearIn } from './serbian';
import { currentIndex } from './store';

export interface SearchHit {
  id: string;
  collection: string;
  /** What it is, in the reader's words: tekst, pojam, kalkulator. */
  kind: string;
  /** Which host it is read on. Znanje is spread across several. */
  site: SiteKey;
  title: string;
  /** The heading of the section the words were found in. */
  heading?: string;
  excerpt: string;
  path: string;
  access: AccessLevel;
  /** True when Veljko named this page as the answer to this question. */
  pinned?: boolean;
}

export interface SearchAnswer {
  hits: SearchHit[];
  total: number;
  /** Which of the two found them. Shown to nobody; logged and tested. */
  engine: 'index' | 'database';
  /**
   * How much of the question the best page answers, 0 to 1. What
   * `hasNoAnswer` reads, so that a page about something near the question
   * is not handed over as if it were the answer.
   */
  coverage: number;
  /** How many of each kind there are, for the filter pills. */
  counts: Record<string, number>;
  /** A spelling the index does know, when this one found little. */
  didYouMean?: string | null;
}

export interface SearchOptions {
  /** The host the reader is on, which is where a result is linked from. */
  site: SiteKey;
  /**
   * The hosts to look in. Konfirs's knowledge is not on one host: the
   * glossary is read on Insights, the trainings on Akademija, and half the
   * blog posts belong to a product rather than to konfirs.com. A reader
   * asking what amortizacija means does not know that and should not have
   * to, so the search looks everywhere and each result says where it is.
   */
  sites?: SiteKey[];
  locale: Locale;
  limit?: number;
  /** Only this kind of thing: tekst, pojam, kalkulator, dokument, obuka. */
  kind?: string;
  /**
   * The year the answer is about: pages that name another one are left out.
   * The year in the question itself, unless a caller says otherwise.
   */
  year?: number;
  /** Off for typeahead, where half a word is not a spelling mistake. */
  suggest?: boolean;
  /** The last word is still being typed. */
  typing?: boolean;
}

/**
 * Below this, no page is about what was asked.
 *
 * Chosen on the working questions and on the topics known to be missing,
 * and `pnpm search:eval` prints both sides of it every time: how many good
 * answers it hides and how many missing topics it catches.
 */
export const ANSWERS_FROM = 0.3;

/**
 * From here on the first page is a good answer. Between the two there is
 * something near the question, and it is offered as that: "Možda pomaže".
 *
 * Chosen on the working questions in the same way. Under it are the topics
 * nobody here writes about ("kupovina stana na kredit", "putno osiguranje",
 * "godišnji odmor") and one good answer in fourteen.
 */
export const SURE_FROM = 0.45;

/** Whether to say plainly that there is no text about this. */
export function hasNoAnswer(answer: { hits: readonly unknown[]; coverage: number }): boolean {
  return answer.hits.length === 0 || answer.coverage < ANSWERS_FROM;
}

/** Whether what was found is near the question and not an answer to it. */
export function mayHelp(answer: { hits: readonly unknown[]; coverage: number }): boolean {
  return !hasNoAnswer(answer) && answer.coverage < SURE_FROM;
}

/** Every host, unless the caller named some. */
export function sitesOf(options: SearchOptions): SiteKey[] {
  return options.sites ?? [...SITE_KEYS];
}

/**
 * The search by words.
 *
 * From the index in memory (`ranker.ts`, `store.ts`), and from the database
 * directly while there is none: on a database whose table is not filled
 * yet, a search box that finds less is still better than one that quietly
 * finds nothing.
 */
export async function search(
  payload: Payload,
  term: string,
  options: SearchOptions,
): Promise<SearchAnswer> {
  const query = term.trim();
  const limit = options.limit ?? 30;
  if (query.length < 2) {
    return { hits: [], total: 0, engine: 'database', coverage: 0, counts: {} };
  }

  const answer =
    (await fromIndex(payload, query, options, limit)) ??
    (await fromDatabase(payload, query, options, limit));

  // A page Veljko has named as the answer goes first, whatever the ranking
  // said. It is removed from the rest of the list, so it is not there twice.
  const pinned =
    (await pinnedFor(payload, query, options)) ?? (await formFor(payload, query, options));
  if (pinned) {
    answer.hits = [pinned, ...answer.hits.filter((hit) => hit.path !== pinned.path)];
    answer.coverage = 1;
  }

  answer.hits = atMostTwoPerPage(oneBulletin(answer.hits, options.site));
  return answer;
}

/** Every host has its own Bilten, and a reader needs one of them. */
function oneBulletin(hits: SearchHit[], here: SiteKey): SearchHit[] {
  const all = hits.filter((hit) => hit.path === '/bilten');
  const kept = all.find((hit) => hit.site === here) ?? all[0];
  return all.length < 2 ? hits : hits.filter((hit) => hit === kept || !all.includes(hit));
}

/** The page named as the answer to this question, if there is one. */
async function pinnedFor(
  payload: Payload,
  query: string,
  options: SearchOptions,
): Promise<SearchHit | null> {
  const needle = fold(query);
  const found = await payload
    .find({
      collection: 'searchPins' as never,
      limit: 200,
      depth: 0,
      overrideAccess: true,
      pagination: false,
    })
    .catch(() => null);
  if (!found) return null;

  const sites = sitesOf(options);
  for (const raw of found.docs) {
    const row = raw as Record<string, unknown>;
    if (fold(String(row.query ?? '')) !== needle) continue;
    const site = String(row.site ?? 'www') as SiteKey;
    if (!sites.includes(site)) continue;
    return {
      id: `pin_${String(row.id)}`,
      collection: 'pins',
      kind: 'odgovor',
      site,
      title: String(row.title ?? ''),
      excerpt: String(row.excerpt ?? ''),
      path: String(row.path ?? ''),
      access: 'public',
      pinned: true,
    };
  }
  return null;
}

/**
 * At most two results from the same page on the first screen.
 *
 * Round 7c made every deadline its own row, which is right: "kada se
 * predaje PPP-PD" is a question about one deadline and not about the
 * calendar. The cost is that a search for the calendar itself came back as
 * four rows with four titles and one address. Two is enough to show that a
 * page answers in more than one way; the rest go to the back rather than
 * away, so nothing is lost for somebody who scrolls.
 */
export function atMostTwoPerPage(hits: SearchHit[]): SearchHit[] {
  const seen = new Map<string, number>();
  const front: SearchHit[] = [];
  const back: SearchHit[] = [];

  for (const hit of hits) {
    const page = pageKey(hit.site, hit.path);
    const count = (seen.get(page) ?? 0) + 1;
    seen.set(page, count);
    (count <= 2 ? front : back).push(hit);
  }
  return [...front, ...back];
}

/** A code with every space and hyphen taken out, for comparing one to another. */
function bareCode(value: string): string {
  return fold(value).replace(/[\s\-_.]/g, '');
}

/**
 * The page that answers a form code.
 *
 * Only an explicit alias counts. A code is never corrected towards a
 * neighbour, because one wrong character in a code is a different form and
 * not a typo, so the list in the admin is the whole of the tolerance.
 */
async function formFor(
  payload: Payload,
  query: string,
  options: SearchOptions,
): Promise<SearchHit | null> {
  const needle = bareCode(query);
  if (needle.length < 2) return null;

  const found = await payload
    .find({
      collection: 'formAliases' as never,
      limit: 200,
      depth: 0,
      overrideAccess: true,
      pagination: false,
    })
    .catch(() => null);
  if (!found) return null;

  const sites = sitesOf(options);
  for (const raw of found.docs) {
    const row = raw as Record<string, unknown>;
    const path = String(row.path ?? '').trim();
    if (!path) continue;

    const code = String(row.code ?? '');
    const names = [
      code,
      ...String(row.aliases ?? '')
        .split(/[\n,]/)
        .map((one) => one.trim()),
    ].filter(Boolean);
    if (!names.some((one) => bareCode(one) === needle)) continue;

    const site = String(row.site ?? 'insights') as SiteKey;
    if (!sites.includes(site)) continue;
    return {
      id: `form_${String(row.id)}`,
      collection: 'pins',
      kind: 'odgovor',
      site,
      title: String(row.title ?? '') || code,
      excerpt: '',
      path,
      access: 'public',
      pinned: true,
    };
  }
  return null;
}

let said = false;

/**
 * Once, and loudly: the database answers worse than the index does, and on
 * the screen the difference looks like a bad search and not like a fault.
 */
function sayNoIndex(payload: Payload): void {
  if (said) return;
  said = true;
  payload.logger.error(
    'Pretraga radi bez svoje tabele "search.pages", pa nalazi mnogo manje nego što treba. ' +
      'Pokrenite `pnpm migrate`, pa `pnpm reindex`.',
  );
}

async function fromIndex(
  payload: Payload,
  query: string,
  options: SearchOptions,
  limit: number,
): Promise<SearchAnswer | null> {
  const index = await currentIndex(payload, options.locale);
  if (!index) {
    sayNoIndex(payload);
    return null;
  }

  const year = options.year ?? yearIn(query) ?? undefined;
  const filter: RankFilter = {
    sites: sitesOf(options),
    ...(options.kind ? { kind: options.kind } : {}),
    ...(year ? { year } : {}),
    ...(options.typing ? { typing: true } : {}),
  };
  const { results, counts } = rank(index, query, filter);

  // A spelling is offered only when it leads somewhere: to a page that
  // answers the corrected question at least as well as this one was.
  const found = results[0]?.coverage ?? 0;
  let better = options.suggest === false ? null : correction(index, query);
  if (better) {
    const then = rank(index, better, filter).results[0]?.coverage ?? 0;
    if (then < SURE_FROM || then < found) better = null;
  }
  return {
    hits: namedFirst(results.map(toHit), query).slice(0, limit),
    total: results.length,
    engine: 'index',
    coverage: found,
    counts,
    ...(better ? { didYouMean: better } : {}),
  };
}

/**
 * A page typed by its whole name goes first.
 *
 * "Vaš klijent je Vaš" loses three of its four words on the way to the
 * index, because in a question they say nothing, and what is left is in
 * half the pages. The whole name, as typed, is compared here instead.
 */
export function namedFirst(hits: SearchHit[], query: string): SearchHit[] {
  const asked = tokens(query).join(' ');
  const named = hits.filter((hit) => tokens(hit.title).join(' ') === asked);
  if (!named.length) return hits;
  return [...named, ...hits.filter((hit) => !named.includes(hit))];
}

async function fromDatabase(
  payload: Payload,
  query: string,
  options: SearchOptions,
  limit: number,
): Promise<SearchAnswer> {
  const hits: SearchHit[] = [];
  const sites = sitesOf(options);

  for (const source of SOURCES) {
    if (source.route && !sites.some((site) => serves(site, source.route as never))) continue;

    const fields = [source.titleField, ...source.excerptFields];
    const found = await payload
      .find({
        collection: source.collection as never,
        where: {
          and: [
            { site: { in: sites } },
            ...(source.drafts ? [{ _status: { equals: 'published' } }] : []),
            ...(source.collection === 'courses' ? offeredOnly() : []),
            { or: fields.map((field) => ({ [field]: { like: query } })) },
          ],
        } as never,
        locale: options.locale,
        limit,
        depth: 0,
        overrideAccess: true,
      })
      .catch(() => null);
    if (!found) continue;

    for (const raw of found.docs) {
      const row = raw as Record<string, unknown>;
      const slug = typeof row.slug === 'string' ? row.slug : '';
      const title =
        typeof row[source.titleField] === 'string' ? (row[source.titleField] as string) : '';
      if (!slug || !title) continue;

      const site = source.site ?? (typeof row.site === 'string' ? (row.site as SiteKey) : null);
      if (!site || !sites.includes(site)) continue;

      hits.push({
        id: documentId(source.collection, row.id as string | number, options.locale),
        collection: source.collection,
        kind: KINDS[source.collection] ?? source.collection,
        site,
        title,
        excerpt:
          source.excerptFields
            .map((field) => (typeof row[field] === 'string' ? (row[field] as string) : ''))
            .find(Boolean) ?? '',
        path: pathOf(source, slug),
        access: (typeof row.access === 'string' ? row.access : 'public') as AccessLevel,
      });
    }
  }

  // A title that matches is a better answer than a summary that does, which
  // is the one piece of ranking SQL will not do for us.
  const needle = query.toLocaleLowerCase('sr-RS');
  hits.sort((a, b) => score(b, needle) - score(a, needle));

  const counts: Record<string, number> = {};
  for (const hit of hits) counts[hit.kind] = (counts[hit.kind] ?? 0) + 1;

  return {
    hits: hits.slice(0, limit),
    total: hits.length,
    engine: 'database',
    // Every hit holds the whole query as it was typed.
    coverage: hits.length > 0 ? 1 : 0,
    counts,
  };
}

function score(hit: SearchHit, needle: string): number {
  const title = hit.title.toLocaleLowerCase('sr-RS');
  if (title === needle) return 3;
  if (title.startsWith(needle)) return 2;
  if (title.includes(needle)) return 1;
  return 0;
}

/** The page that won, opened at the section that says it. */
function toHit({ document, page }: Ranked): SearchHit {
  return {
    id: document.id,
    collection: page.collection,
    kind: page.kind,
    site: page.site,
    title: page.title,
    heading: document.title === page.title ? document.heading : document.title,
    // What a reader has to pay for or sign in for is found by its words and
    // shown by its summary, never by the text itself.
    excerpt:
      document !== page && page.access === 'public' ? document.body || page.excerpt : page.excerpt,
    path: document.path,
    access: page.access,
  };
}
