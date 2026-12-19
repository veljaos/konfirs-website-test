import type { Payload } from 'payload';
import type { AccessLevel } from '@/lib/access';
import type { Locale } from '@/lib/i18n/locales';
import type { SiteKey } from '@/lib/site';
import { KINDS } from './documents';
import { embedQuery, embeddingsConfigured } from './embed';
import { atMostTwoPerPage, search as lexical, sitesOf, type SearchHit } from './query';
import { nearestPassages, vectorsReady } from './vectors';

/**
 * One search over everything in Znanje, in the words a person would say it.
 *
 * Two halves, each good at what the other is bad at.
 *
 *   Lexical (Meilisearch) finds a word. Somebody who types "PPP-PD" or
 *   "obrazac M-4" wants the document with that string in it, and no vector
 *   beats an index at that.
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

/** RRF's constant. 60 is the value from the paper and the usual default. */
const K = 60;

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
  /** A spelling the index does know, when this one found little. */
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

/**
 * Does this read like a question rather than a word?
 *
 * A question is routed to the semantic half first; a single word or a code
 * is a lexical lookup. It only changes the order of the two lists' weights,
 * never whether a result is shown, so a wrong guess costs nothing.
 */
export function looksLikeAQuestion(term: string): boolean {
  const text = term.trim().toLocaleLowerCase('sr-RS');
  if (text.includes('?')) return true;
  if (text.split(/\s+/).length >= 5) return true;
  return /^(kada|kad|kako|zašto|zasto|šta|sta|koji|koja|koje|koliko|da li|gde|ko )/.test(text);
}

export async function hybridSearch(
  payload: Payload,
  term: string,
  options: HybridOptions,
): Promise<HybridAnswer> {
  const query = term.trim();
  const limit = options.limit ?? 30;
  if (query.length < 2) {
    return { hits: [], total: 0, engines: { lexical: false, semantic: false }, counts: {} };
  }

  const words = await lexical(payload, query, { ...options, limit: limit * 2 });

  const passages = await semantic(payload, query, options, limit * 2);

  // The semantic half weighs more when the question is a question, because
  // that is where words fail. Never to zero on either side: an exact code in
  // a long question must still win.
  const question = looksLikeAQuestion(query);
  const weights = question ? { lexical: 0.8, semantic: 1.2 } : { lexical: 1.2, semantic: 0.8 };

  const scores = new Map<string, HybridHit>();

  words.hits.forEach((hit, index) => {
    scores.set(hit.id, {
      ...hit,
      found: 'lexical',
      score: weights.lexical / (K + index + 1),
    });
  });

  passages.forEach((hit, index) => {
    const found = scores.get(hit.documentId);
    const add = weights.semantic / (K + index + 1);
    if (found) {
      found.score += add;
      found.found = 'both';
      found.passage ??= hit.passage;
      return;
    }
    scores.set(hit.documentId, {
      id: hit.documentId,
      collection: hit.collection,
      kind: KINDS[hit.collection] ?? hit.collection,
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

  // The same cap the lexical half applies: at most two rows from one page
  // on the first screen, so a page with many passages, like the deadline
  // calendar with a row per deadline, cannot fill it by itself.
  const ranked = atMostTwoPerPage(
    [...scores.values()].sort((one, two) => two.score - one.score),
  ) as HybridHit[];
  const hits = ranked.slice(0, limit);

  // The counts are the lexical half's facets where there are any, and the
  // merged list's own otherwise: the semantic half can add a kind the
  // lexical half never saw, and a pill with no count is worse than none.
  const counts: Record<string, number> = { ...words.counts };
  for (const hit of hits) {
    if (counts[hit.kind] === undefined) counts[hit.kind] = 0;
  }

  return {
    hits,
    total: scores.size,
    engines: { lexical: words.hits.length > 0, semantic: passages.length > 0 },
    counts,
    ...(words.didYouMean ? { didYouMean: words.didYouMean } : {}),
  };
}

/** The semantic half on its own, for the evaluation and for the fusion. */
export async function semantic(
  payload: Payload,
  query: string,
  options: HybridOptions,
  limit = 30,
): Promise<Awaited<ReturnType<typeof nearestPassages>>> {
  if (!embeddingsConfigured()) return [];
  if (!(await vectorsReady(payload))) return [];
  const vector = await embedQuery(query);
  if (!vector) return [];

  const found = await nearestPassages(payload, vector, {
    sites: sitesOf(options),
    locale: options.locale,
    limit,
  });

  const nearest = found[0]?.distance;
  if (nearest === undefined || nearest > NEAREST_MUST_BE) return [];
  return found.filter((hit) => hit.distance <= nearest + WINDOW);
}
