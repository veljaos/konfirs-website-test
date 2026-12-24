import type { Payload } from 'payload';
import type { AccessLevel } from '@/lib/access';
import type { Locale } from '@/lib/i18n/locales';
import type { SiteKey } from '@/lib/site';
import { KINDS } from './documents';
import { embedQuery, embeddingsConfigured } from './embed';
import { search as lexical, sitesOf, type SearchHit } from './query';
import { onTheSide, pageKey } from './ranker';
import { currentIndex } from './store';
import { nearestPassages, vectorsReady } from './vectors';

/**
 * One search over everything in Znanje, in the words a person would say it.
 *
 * Two halves, each good at what the other is bad at.
 *
 *   Lexical (`ranker.ts`) finds a word. Somebody who types "PPP-PD" or
 *   "obrazac M-4" wants the document with that string in it, and no vector
 *   beats a word at that.
 *
 *   Semantic (bge-m3 in pgvector) finds a meaning. "kada mi stiže PDV ako
 *   fakturišem u decembru, a plate mi u januaru" shares almost no words with
 *   the article that answers it, and the lexical half returns nothing.
 *
 * They are combined with reciprocal rank fusion: each list contributes
 * `1 / (k + rank)` to a document's score, and the lists are merged by that
 * sum. RRF needs no comparable scores between the two engines, which is the
 * reason it is used rather than a weighted sum of a BM25 score and a cosine
 * distance: those two numbers are not on the same scale and never will be.
 *
 * Nothing here writes an answer. The search finds Konfirs's own text and
 * shows it. Writing a new answer about tax with a model is a product and a
 * liability decision, and it is Veljko's to make; the seam for it is the
 * passage this returns, which is exactly what such an answer would be
 * grounded in.
 */

/**
 * RRF's constant: how quickly a place further down is worth less.
 *
 * The paper says 60, for lists of a thousand, and with 60 the first place
 * and the fifth are worth nearly the same. A reader looks at three.
 */
const K = 10;

/**
 * What a vote of the words is worth against a vote of the meaning.
 *
 * While the words were a general engine's, the two were nearly equal. The
 * ranking in `ranker.ts` is right about the first place far more often than
 * the vectors are, and with equal votes the vectors took good answers down.
 * Chosen on the working questions, of 1, 1.5, 2, 3, 4 and 6. In English the
 * words are not ahead, because half of what is there is a Serbian term, so
 * there the votes stay equal.
 */
const WORDS: Record<Locale, number> = { sr: 2, en: 1 };

/**
 * How near the nearest passage has to be before the semantic half says
 * anything at all.
 *
 * A vector search always has an answer: the nearest neighbour of "zzzqqq"
 * is whichever passage happens to be least unlike it, and a page of those
 * is worse than "nema rezultata". Measured on this content, a real question
 * lands at a cosine distance of about 0.26 to 0.36 from the passage that
 * answers it; "zzzqqq", "qwertyuiop asdf" and "recipe for bread" all land
 * at 0.50 and up. The gate sits between, and the forty-question evaluation
 * was run on either side of it: hit@3 is the same with it as without, so it
 * costs nothing and it is what makes a nonsense query say so.
 */
const NEAREST_MUST_BE = 0.45;

/**
 * And how much further than the best a hit may be and still be shown.
 *
 * Without it one good answer drags a tail of loosely related pages behind
 * it, which is the other way a vector search lies: everything is a little
 * bit similar to everything.
 */
const WINDOW = 0.25;

/**
 * And how little of the first page's votes a page may have and still be
 * shown. On the working questions no good answer in the first three has
 * less, and without it every search ended in thirty pages about nothing.
 */
const LEAST_VOTES = 0.35;

export interface HybridHit extends SearchHit {
  /** The passage that matched, when the semantic half found it. */
  passage?: string;
  /** Which half found it. Shown to nobody; logged and tested. */
  found: 'lexical' | 'semantic' | 'both';
  score: number;
}

export interface HybridAnswer {
  hits: HybridHit[];
  total: number;
  /** What actually ran, so a page can say "pretraga po rečima" when it must. */
  engines: { lexical: boolean; semantic: boolean };
  /** How many of each kind, for the filter pills. */
  counts: Record<string, number>;
  /** How much of the question the best page answers, by its words, 0 to 1. */
  coverage: number;
  /** A spelling the index does know, when this one is nowhere. */
  didYouMean?: string | null;
}

export interface HybridOptions {
  /** The host the reader is on. */
  site: SiteKey;
  /** The hosts to look in. Every one of them, unless a caller narrows it. */
  sites?: SiteKey[];
  locale: Locale;
  limit?: number;
  /** Only this kind of thing. */
  kind?: string;
  /** Only content about this year. */
  year?: number;
}

export async function hybridSearch(
  payload: Payload,
  term: string,
  options: HybridOptions,
): Promise<HybridAnswer> {
  const query = term.trim();
  const limit = options.limit ?? 30;
  if (query.length < 2) {
    return {
      hits: [],
      total: 0,
      engines: { lexical: false, semantic: false },
      coverage: 0,
      counts: {},
    };
  }

  // Neither half waits for the other: one is a millisecond, the other is a
  // model working out a vector.
  // Both look at every kind, so that the pills count what is really there.
  const { kind, ...every } = options;
  const [words, passages] = await Promise.all([
    lexical(payload, query, { ...every, limit: limit * 2 }),
    semantic(payload, query, every, limit * 2),
  ]);

  // By page and not by section: the two halves often find the same page at
  // two different headings, and that is one answer with two votes.
  const scores = new Map<string, HybridHit>();

  words.hits.forEach((hit, index) => {
    const page = pageKey(hit.site, hit.path);
    if (scores.has(page)) return;
    scores.set(page, {
      ...hit,
      found: 'lexical',
      score: WORDS[options.locale] / (K + index + 1),
    });
  });

  const voted = new Set<string>();
  passages.forEach((hit) => {
    const page = pageKey(hit.site, hit.path);
    if (voted.has(page)) return;
    const found = scores.get(page);
    // The words decide whether the contact page is what was asked for.
    if (!found && onTheSide(hit.path)) return;
    voted.add(page);

    const add = 1 / (K + voted.size);
    if (found) {
      found.score += add;
      found.found = 'both';
      // The link opens where the words are, so a passage from another
      // section of the page would not be what the reader lands on.
      if (!found.path.includes('#') || found.path === hit.path) found.passage ??= hit.passage;
      return;
    }
    scores.set(page, {
      id: hit.documentId,
      collection: hit.collection,
      kind: hit.kind,
      site: hit.site,
      title: hit.title,
      excerpt: hit.passage.slice(0, 220),
      path: hit.path,
      access: hit.access as AccessLevel,
      passage: hit.passage,
      found: 'semantic',
      score: add,
    });
  });

  const ranked = [...scores.values()].sort((one, two) => two.score - one.score);
  const least = (ranked[0]?.score ?? 0) * LEAST_VOTES;
  const shown = ranked.filter((hit) => hit.score >= least).slice(0, limit);
  const hits = kind ? shown.filter((hit) => hit.kind === kind) : shown;

  const counts: Record<string, number> = {};
  for (const hit of shown) counts[hit.kind] = (counts[hit.kind] ?? 0) + 1;

  return {
    hits,
    total: hits.length,
    engines: { lexical: words.hits.length > 0, semantic: passages.length > 0 },
    coverage: words.coverage,
    counts,
    ...(words.didYouMean ? { didYouMean: words.didYouMean } : {}),
  };
}

/** What the semantic half found, with what kind of thing it is. */
export type Passage = Awaited<ReturnType<typeof nearestPassages>>[number] & { kind: string };

/** The semantic half on its own, for the evaluation and for the fusion. */
export async function semantic(
  payload: Payload,
  query: string,
  options: HybridOptions,
  limit = 30,
): Promise<Passage[]> {
  if (!embeddingsConfigured()) return [];
  if (!(await vectorsReady(payload))) return [];
  const [vector, index] = await Promise.all([
    embedQuery(query),
    currentIndex(payload, options.locale),
  ]);
  if (!vector || !index) return [];

  const found = await nearestPassages(payload, vector, {
    sites: sitesOf(options),
    locale: options.locale,
    limit,
  });

  const nearest = found[0]?.distance;
  if (nearest === undefined || nearest > NEAREST_MUST_BE) return [];
  return found
    .filter((hit) => hit.distance <= nearest + WINDOW)
    .map((hit) => {
      const now = index.documents.get(hit.documentId);
      return {
        ...hit,
        kind: now?.kind ?? KINDS[hit.collection] ?? hit.collection,
        // Locked text is found by its meaning and shown by its summary.
        passage: hit.access === 'public' ? hit.passage : (now?.excerpt ?? ''),
      };
    })
    .filter((hit) => !options.kind || hit.kind === options.kind);
}
