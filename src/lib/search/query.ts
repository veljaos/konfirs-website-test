import type { Payload } from 'payload';
import type { AccessLevel } from '@/lib/access';
import type { Locale } from '@/lib/i18n/locales';
import { serves } from '@/lib/routes';
import { SITE_KEYS, type SiteKey } from '@/lib/site';
import { KINDS, SOURCES, documentId, type SearchDocument } from './documents';
import { INDEX, searchClient } from './meili';
import { fold, lexicalQuery, stemField, tokens, yearIn } from './serbian';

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
  /** The section's own text, for the passage under the title. */
  body?: string;
  path: string;
  access: AccessLevel;
  /** True when Veljko named this page as the answer to this question. */
  pinned?: boolean;
}

export interface SearchAnswer {
  hits: SearchHit[];
  total: number;
  /** Which of the two found them. Shown to nobody; logged and tested. */
  engine: 'meilisearch' | 'database';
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
  /** Only content about this year. */
  year?: number;
  /** Off for typeahead, where a second query would cost more than it buys. */
  suggest?: boolean;
}

/** Every host, unless the caller named some. */
export function sitesOf(options: SearchOptions): SiteKey[] {
  return options.sites ?? [...SITE_KEYS];
}

/**
 * Search, with Meilisearch when it answers and the database when it does
 * not.
 *
 * The fallback is not a toy: it is the same collections, the same fields and
 * the same ordering rules, matched with SQL `like` instead of a ranking
 * engine. It is slower and it does not forgive a typo, but it is never
 * absent, and a search box that quietly returns nothing because a container
 * is down is the one outcome worth engineering against.
 */
export async function search(
  payload: Payload,
  term: string,
  options: SearchOptions,
): Promise<SearchAnswer> {
  const query = term.trim();
  const limit = options.limit ?? 30;
  if (query.length < 2) {
    return { hits: [], total: 0, engine: 'database', counts: {} };
  }

  const fromIndex = await fromMeili(query, options, limit);
  const answer = fromIndex ?? (await fromDatabase(payload, query, options, limit));

  // A page Veljko has named as the answer goes first, whatever the ranking
  // said. It is removed from the rest of the list, so it is not there twice.
  const pinned =
    (await pinnedFor(payload, query, options)) ?? (await formFor(payload, query, options));
  if (pinned) {
    answer.hits = [pinned, ...answer.hits.filter((hit) => hit.path !== pinned.path)];
  }

  answer.hits = atMostTwoPerPage(answer.hits);
  return answer;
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
    const page = hit.path.split('#')[0] ?? hit.path;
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

async function fromMeili(
  query: string,
  options: SearchOptions,
  limit: number,
): Promise<SearchAnswer | null> {
  const client = searchClient();
  if (!client) return null;

  const sites = sitesOf(options);
  const filters = [`site IN [${sites.join(', ')}]`, `locale = ${options.locale}`];
  if (options.kind) filters.push(`kind = ${options.kind}`);
  if (options.year) filters.push(`year = ${String(options.year)}`);

  /**
   * What is actually sent to the index.
   *
   * The question's scaffolding is dropped — "šta", "da li", "koliko" pull
   * common documents up and say nothing about the subject — and the stems
   * of what is left are added, so a reader who types "poreza" finds a title
   * that says "porez". The original words are kept in front of the stems,
   * because `attribute` ranking reads the order and an exact word should
   * still win.
   */
  const lexical = lexicalQuery(query);
  const stemmed = stemField(lexical);
  const hasStems = Boolean(stemmed) && stemmed !== lexical;

  try {
    /**
     * Two searches, not one, merged by rank.
     *
     * The first is the words as typed, which is what should win when the
     * reader's word is the page's word. The second is their stems, which is
     * what finds "porez" when somebody typed "porezima". Sending both as one
     * string was tried and is worse: the two sets of terms compete inside
     * one `words` score, so a page matching half the words and none of the
     * stems ranks like a page matching half of each.
     *
     * Merging two ranked lists is the same reciprocal-rank fusion the
     * hybrid search uses, for the same reason: it needs no comparable
     * scores, only an order from each side.
     */
    const { results } = await client.multiSearch({
      queries: [
        /*
         * The precise pass, first and on its own terms.
         *
         * It searches only what names a thing — the title, the keywords an
         * editor wrote, the questions it answers, and the stems of those —
         * and it requires every word of the query to be there. A page
         * whose name is the answer therefore wins outright, which is what
         * round 8 asked for: "odluka za godišnji popis" was losing to a
         * long page that happened to contain all four words somewhere.
         *
         * Nothing is lost when it finds nothing: it is one query of three
         * sent together, and the broad passes below are unchanged.
         */
        {
          indexUid: INDEX,
          q: stemmed || lexical,
          limit: limit,
          matchingStrategy: 'all',
          attributesToSearchOn: ['title', 'keywords', 'questions', 'titleStem', 'heading'],
          filter: filters,
          attributesToRetrieve: RETRIEVE,
        },
        {
          indexUid: INDEX,
          q: lexical,
          limit: limit * 2,
          matchingStrategy: 'frequency',
          filter: filters,
          facets: ['kind'],
          attributesToRetrieve: RETRIEVE,
        },
        ...(hasStems
          ? [
              {
                indexUid: INDEX,
                q: stemmed,
                limit: limit * 2,
                matchingStrategy: 'frequency' as const,
                filter: filters,
                attributesToRetrieve: RETRIEVE,
              },
            ]
          : []),
        /*
         * The wide net, used only when the precise pass found almost
         * nothing. `last` drops the query's words from the end until
         * something matches, which is the opposite of `frequency` and the
         * right opposite here: when a question has no answer by name, the
         * first words of it are usually the subject.
         */
        {
          indexUid: INDEX,
          q: lexical,
          limit: limit * 2,
          matchingStrategy: 'last' as const,
          filter: filters,
          attributesToRetrieve: RETRIEVE,
        },
      ],
    });

    const precise = ((results[0]?.hits ?? []) as unknown as SearchDocument[]).map(toHit);
    const result = results[1];
    if (!result) return null;
    const merged = fuse(
      (result.hits as unknown as SearchDocument[]).map(toHit),
      // Without a stem query the third result is the wide net, not stems.
      hasStems ? ((results[2]?.hits ?? []) as unknown as SearchDocument[]).map(toHit) : [],
      limit,
    );

    /*
     * The precise hits go in front, in their own order, and the broad list
     * follows without repeating them.
     */
    const widest =
      precise.length < 3
        ? ((results[results.length - 1]?.hits ?? []) as unknown as SearchDocument[]).map(toHit)
        : [];

    const seenPaths = new Set(precise.map((hit) => hit.path));
    const broad = merged.filter((hit) => !seenPaths.has(hit.path));
    for (const hit of broad) seenPaths.add(hit.path);
    const ordered = [...precise, ...broad, ...widest.filter((hit) => !seenPaths.has(hit.path))];
    const apart = ordered.length ? null : await wordByWord(client, lexical, filters, limit);
    const found = demoteHomePages(apart?.hits ?? ordered, query);
    const hits = namedFirst(found, query).slice(0, limit);
    const counts = apart?.counts ?? ((result.facetDistribution?.kind ?? {}) as Counts);
    const answer: SearchAnswer = {
      hits,
      total: apart?.total ?? result.estimatedTotalHits ?? hits.length,
      engine: 'meilisearch',
      counts,
    };

    // Little or nothing found: offer a spelling the index does know, and
    // run it, so the reader sees results rather than an apology.
    if (options.suggest !== false && hits.length < 3) {
      const better = await suggest(client, query, filters);
      if (better && better !== lexical) {
        answer.didYouMean = better;
        if (hits.length === 0) {
          const second = await client.index(INDEX).search(better, {
            limit,
            matchingStrategy: 'frequency',
            filter: filters,
            facets: ['kind'],
          });
          const more = (second.hits as unknown as SearchDocument[]).map(toHit);
          if (more.length) {
            answer.hits = more;
            answer.total = second.estimatedTotalHits ?? more.length;
            answer.counts = (second.facetDistribution?.kind ?? {}) as Record<string, number>;
          }
        }
      }
    }

    return answer;
  } catch (error) {
    console.warn(
      `Search: Meilisearch did not answer, falling back to the database. ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
    return null;
  }
}

type Counts = Record<string, number>;

/**
 * Each word of the query on its own, for when all of them together found
 * nothing.
 *
 * Meilisearch never gives up the first word under `last`, nor the rarest
 * under `frequency`. "postvoani molim vas hitno mi treba ugovor za radinka"
 * therefore returned nothing: a misspelt greeting nobody ever wrote is the
 * first word, and "hitno" and "radinka" are equally rare and never on one
 * page, so "ugovor" was not tried.
 *
 * Asked for one by one, a word the index does not know costs nothing, and
 * a page that answers to several of them rises above one that has a single
 * word. One known word is enough for an answer.
 *
 * And when not one of them is known, their beginnings are tried: "likvdian"
 * is nowhere, "likv" is likvidnost and likvidacija. A query whose words do
 * not even begin like anything here, like "zzzqqq", still finds nothing,
 * and the page says so.
 */
async function wordByWord(
  client: NonNullable<ReturnType<typeof searchClient>>,
  lexical: string,
  filters: string[],
  limit: number,
): Promise<{ hits: SearchHit[]; total: number; counts: Counts } | null> {
  const words = [...new Set(lexical.split(/\s+/).filter(Boolean))].slice(0, 20);
  const beginnings = (letters: number) =>
    words.filter((word) => word.length > letters + 1).map((word) => word.slice(0, letters));

  let scored = new Map<string, { hit: SearchHit; score: number }>();
  for (const list of [words, beginnings(5), beginnings(4)]) {
    if (list.length === 0) continue;
    scored = new Map();
    const { results } = await client.multiSearch({
      queries: [...new Set(list)].map((q) => ({
        indexUid: INDEX,
        q,
        limit: limit * 2,
        filter: filters,
        attributesToRetrieve: RETRIEVE,
      })),
    });
    for (const result of results) {
      (result.hits as unknown as SearchDocument[]).map(toHit).forEach((hit, index) => {
        const score = (scored.get(hit.id)?.score ?? 0) + 1 / (K + index + 1);
        scored.set(hit.id, { hit, score });
      });
    }
    if (scored.size > 0) break;
  }
  if (scored.size === 0) return null;

  const all = [...scored.values()].sort((one, two) => two.score - one.score).map((one) => one.hit);
  const counts: Counts = {};
  for (const hit of all) counts[hit.kind] = (counts[hit.kind] ?? 0) + 1;
  return { hits: all.slice(0, limit), total: all.length, counts };
}

/**
 * The names a visitor would type when they actually want a home page.
 *
 * Five hosts each have one, and a home page is a page about everything: it
 * carries the words of every service on it, so it matches a question about
 * any of them and answers none. Round 7c found them above the answer for
 * "knjigovodstvo za građevinsku firmu" and for half a dozen others.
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

/**
 * A home page goes to the back unless the reader asked for one.
 *
 * It is not removed: somebody searching "konfirs" should get konfirs.com,
 * and somebody who scrolls far enough may still want it. What it loses is
 * the top of the list, which belongs to the page that answers the question.
 */
function demoteHomePages(hits: SearchHit[], query: string): SearchHit[] {
  const asked = new Set(tokens(query));
  if ([...asked].some((word) => BRAND_WORDS.has(word))) return hits;

  /*
   * Round 8: `/pocetna` is a home page too, and that is where this was
   * failing. A home page's document is seeded with the slug `pocetna`, so
   * the index holds it at `/pocetna` and not at `/`, and the rule written
   * in round 7c matched nothing at all. Five `/pocetna` pages were still
   * answering questions about everything.
   */
  const home = hits.filter((hit) => hit.path === '/' || hit.path === '' || hit.path === '/pocetna');
  if (!home.length || home.length === hits.length) return hits;
  return [...hits.filter((hit) => !home.includes(hit)), ...home];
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

/** The fields a result needs, named once. */
const RETRIEVE = [
  'id',
  'collection',
  'kind',
  'site',
  'title',
  'heading',
  'excerpt',
  'body',
  'path',
  'access',
];

/** How much weight a rank one place further down carries. */
const K = 60;

/**
 * Two ranked lists into one, by reciprocal rank.
 *
 * Neither list's scores mean anything next to the other's, so only the
 * order is used. The words list weighs more than the stems list, because a
 * page that uses the reader's own word is a better answer than one that
 * merely shares a root with it.
 */
function fuse(words: SearchHit[], stemsList: SearchHit[], limit: number): SearchHit[] {
  const scored = new Map<string, { hit: SearchHit; score: number }>();
  words.forEach((hit, index) => {
    scored.set(hit.id, { hit, score: 1.2 / (K + index + 1) });
  });
  stemsList.forEach((hit, index) => {
    const found = scored.get(hit.id);
    const add = 0.8 / (K + index + 1);
    if (found) found.score += add;
    else scored.set(hit.id, { hit, score: add });
  });
  return [...scored.values()]
    .sort((one, two) => two.score - one.score)
    .slice(0, limit)
    .map((one) => one.hit);
}

/**
 * "Da li ste mislili": a spelling the index does know.
 *
 * Rather than keeping a dictionary of our own, each word of the query is
 * asked of the index on its own, with typo tolerance doing the work it
 * already does, and the best title it finds supplies the correction. It
 * costs one query, it needs nothing to be built or kept in step with the
 * content, and it can only ever suggest words that are really in there.
 */
async function suggest(
  client: NonNullable<ReturnType<typeof searchClient>>,
  query: string,
  filters: string[],
): Promise<string | null> {
  const words = lexicalQuery(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;

  const corrected: string[] = [];
  let changed = false;

  for (const word of words) {
    if (word.length < 5) {
      corrected.push(word);
      continue;
    }
    const result = await client
      .index(INDEX)
      .search(word, { limit: 1, filter: filters, attributesToRetrieve: ['title'] })
      .catch(() => null);
    const title = (result?.hits?.[0] as { title?: string } | undefined)?.title ?? '';
    const near = fold(title)
      .split(/[^\p{L}\p{N}]+/u)
      .filter((one) => one.length >= 4)
      .find((one) => one !== word && distance(one, word) <= 2);
    if (near) {
      corrected.push(near);
      changed = true;
      continue;
    }
    corrected.push(word);
  }

  return changed ? corrected.join(' ') : null;
}

/** Levenshtein, capped: anything past the cap is simply "too far". */
function distance(a: string, b: string, cap = 3): number {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  let previous = Array.from({ length: b.length + 1 }, (_value, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const current = [i];
    for (let j = 1; j <= b.length; j += 1) {
      current[j] = Math.min(
        (previous[j] ?? 0) + 1,
        (current[j - 1] ?? 0) + 1,
        (previous[j - 1] ?? 0) + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    }
    previous = current;
  }
  return previous[b.length] ?? cap + 1;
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
      if (typeof row.placeholderNote === 'string' && row.placeholderNote.trim() !== '') continue;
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
        path: source.prefix ? `${source.prefix}/${slug}` : slug === 'home' ? '/' : `/${slug}`,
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

  return { hits: hits.slice(0, limit), total: hits.length, engine: 'database', counts };
}

function score(hit: SearchHit, needle: string): number {
  const title = hit.title.toLocaleLowerCase('sr-RS');
  if (title === needle) return 3;
  if (title.startsWith(needle)) return 2;
  if (title.includes(needle)) return 1;
  return 0;
}

function toHit(document: SearchDocument): SearchHit {
  return {
    id: document.id,
    collection: document.collection,
    kind: document.kind,
    site: document.site,
    title: document.title,
    heading: document.heading,
    excerpt: document.excerpt,
    body: document.body,
    path: document.path,
    access: document.access,
  };
}

/** A year the query names, used as a filter when the reader did not set one. */
export function yearFilterFor(query: string): number | undefined {
  return yearIn(query) ?? undefined;
}
