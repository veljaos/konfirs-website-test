import type { Payload } from 'payload';
import type { AccessLevel } from '@/lib/access';
import { LOCALES, type Locale } from '@/lib/i18n/locales';
import { serves, type CodeRoute } from '@/lib/routes';
import { SITE_KEYS, type SiteKey } from '@/lib/site';
import { isUnread } from '@/lib/blocks/placeholders';
import { demoPageRedirects } from '@/lib/liro';
import { retiredTo } from '@/lib/retired-paths';
import { sectionsOfBlocks, textOfBlocks } from './blocks';
import { plainTextOf, sectionsOf } from './sections';
import { fold, latin, looksLikeACode, stemField, tokens } from './serbian';

/**
 * What the index holds.
 *
 * One row per document per language, flattened to the five things a result
 * needs: what it is, where it lives, what it is called, a line of context,
 * and the text itself. Nothing else goes in, because an index is a copy and
 * every field copied is a field that can go stale.
 *
 * `access` travels with the row so a locked document can be listed with its
 * title and a word saying what it would take to open it, which is what the
 * rest of the site does. The body of a locked document is indexed: the
 * search page never prints it, and keeping it out would mean a subscriber
 * cannot find what they are paying for.
 */
export interface SearchDocument {
  /** `posts_17_sr_s2`: one row, one language, one section. */
  id: string;
  /** `posts_17_sr`: every section of the same page shares it. */
  page: string;
  collection: string;
  /** What it is, for the filters: a post, a term, a calculator, a code list. */
  kind: string;
  site: SiteKey;
  locale: Locale;
  title: string;
  /** The heading this section sits under, empty for the opening section. */
  heading: string;
  excerpt: string;
  body: string;
  /**
   * The questions this text says it answers, and the other words for what it
   * is about. Both are written by hand in "Pretraga i veze", and both are
   * searched ahead of the body: a question is the whole of what a reader
   * typed, and a keyword is the name the text does not use for itself.
   */
  questions: string;
  keywords: string;
  /**
   * The name of the thing, stemmed: the title, the keywords and the
   * questions and nothing else. It is what the precise pass searches, so
   * that a page whose name is the answer can win against a long page that
   * merely contains the words.
   */
  titleStem: string;
  /** Everything above, stemmed, so a case ending does not hide a word. */
  stem: string;
  /** Form codes, PIB-shaped numbers and years, matched letter for letter. */
  codes: string;
  /** The year the text is about, where it names one. */
  year: number | null;
  path: string;
  access: AccessLevel;
  updatedAt: string;
}

export interface Source {
  collection: string;
  /**
   * The host this collection belongs to, for the one collection that has no
   * `site` field of its own. Without it the rows have no host to be filtered
   * by and never reach the index at all, silently.
   */
  site?: SiteKey;
  /** Where a row of this collection is read. */
  prefix: string;
  /** The host route that has to be served for this to be reachable. */
  route?: CodeRoute;
  titleField: string;
  excerptFields: string[];
  bodyFields: string[];
  /** Collections with drafts are indexed published only. */
  drafts?: boolean;
  /** False where the body is not prose and has no headings to cut at. */
  chunked?: boolean;
}

/**
 * How long a page has to be before it is indexed block by block.
 *
 * About fifteen hundred characters is three or four screens: long enough
 * that the page is several subjects rather than one, which is when holding
 * it as a single document starts to cost.
 */
const LONG_PAGE = 1500;

export const SOURCES: Source[] = [
  {
    collection: 'posts',
    prefix: '/blog',
    route: 'blog',
    titleField: 'title',
    excerptFields: ['excerpt'],
    bodyFields: ['body'],
    drafts: true,
  },
  {
    collection: 'knowledgeBase',
    prefix: '/baza-znanja',
    route: 'baza-znanja',
    titleField: 'title',
    excerptFields: ['summary'],
    bodyFields: ['body'],
    drafts: true,
  },
  {
    collection: 'glossary',
    prefix: '/recnik',
    route: 'recnik',
    titleField: 'term',
    excerptFields: [],
    bodyFields: ['body'],
    drafts: true,
  },
  {
    collection: 'documents',
    prefix: '/dokumenti',
    route: 'dokumenti',
    titleField: 'title',
    excerptFields: ['description'],
    bodyFields: [],
  },
  {
    collection: 'caseStudies',
    prefix: '/studije',
    route: 'studije',
    titleField: 'title',
    excerptFields: ['summary'],
    bodyFields: ['body'],
    drafts: true,
  },
  {
    collection: 'courses',
    prefix: '/kursevi',
    route: 'kursevi',
    titleField: 'title',
    excerptFields: ['summary'],
    bodyFields: ['body'],
    drafts: true,
  },
  {
    collection: 'programs',
    site: 'www',
    prefix: '/programi',
    route: 'programi',
    titleField: 'name',
    excerptFields: ['summary'],
    bodyFields: ['description'],
    drafts: true,
  },
  {
    collection: 'industries',
    site: 'www',
    prefix: '/knjigovodstvo-za',
    route: 'knjigovodstvo-za',
    titleField: 'name',
    excerptFields: ['summary'],
    bodyFields: ['body'],
    drafts: true,
  },
  {
    collection: 'calculators',
    prefix: '/kalkulatori',
    route: 'kalkulatori',
    titleField: 'name',
    excerptFields: ['description'],
    bodyFields: [],
  },
  {
    collection: 'code-lists',
    prefix: '/sifarnici',
    route: 'sifarnici',
    titleField: 'name',
    excerptFields: ['intro'],
    // The rows themselves are indexed: somebody looking for a code is
    // searching for the thing inside the list, not for the list's title.
    bodyFields: ['data'],
    drafts: true,
    chunked: false,
  },
  {
    collection: 'pages',
    prefix: '',
    titleField: 'title',
    excerptFields: ['seo.description'],
    // Most of the site is not an article: a page is a hero, some cards, a
    // process line, a price list and an FAQ. Those words are the page, and
    // the index held nothing but the title until this round.
    bodyFields: ['blocks'],
    drafts: true,
    // Not rich text, so there are no headings to cut at; a long page is cut
    // at its blocks instead, which `toDocuments` does for any block array.
    chunked: false,
  },
];

/** Whether a collection has anything to do with the search index at all. */
export function indexed(collection: string): boolean {
  return SOURCES.some((source) => source.collection === collection);
}

/** Every row of every indexed collection, in every language, as documents. */
export async function buildDocuments(
  payload: Payload,
  options: { sites?: SiteKey[]; locales?: Locale[] } = {},
): Promise<SearchDocument[]> {
  const sites = options.sites ?? [...SITE_KEYS];
  const locales = options.locales ?? [...LOCALES];
  const out: SearchDocument[] = [];

  for (const source of SOURCES) {
    for (const locale of locales) {
      const found = await payload
        .find({
          collection: source.collection as never,
          ...(source.drafts ? { where: { _status: { equals: 'published' } } } : {}),
          locale,
          limit: 2000,
          depth: 0,
          overrideAccess: true,
          pagination: false,
        })
        .catch(() => null);
      if (!found) continue;

      for (const raw of found.docs) {
        for (const document of toDocuments(raw as Record<string, unknown>, source, locale)) {
          if (!sites.includes(document.site)) continue;
          if (source.route && !serves(document.site, source.route)) continue;
          out.push(document);
        }
      }
    }
  }

  // The pages that are code and not content: the calendar, the middle rate,
  // the questionnaire, the chooser, the verification page and the rest. They
  // live in `./routes`, which imports this file, so they are added here
  // rather than listed in SOURCES.
  const { routeDocuments, deadlineDocuments } = await import('./routes');
  out.push(...routeDocuments({ sites, locales }));
  out.push(...(await deadlineDocuments(payload, { sites, locales })));

  return out;
}

/**
 * The key of one row in one language.
 *
 * Meilisearch accepts only letters, digits, hyphens and underscores in a
 * primary key, so a colon — the obvious separator — is rejected outright
 * and the whole batch fails with it. Underscores it is, and this is the one
 * place that spells the key out, so the hooks that delete a document cannot
 * disagree with the script that wrote it.
 */
export function documentId(collection: string, id: string | number, locale: Locale): string {
  return `${collection}_${String(id)}_${locale}`;
}

/** Where a row is read: a page's slug is its whole address, the rest sits under a prefix. */
export function pathOf(source: Source, slug: string): string {
  if (source.prefix) return `${source.prefix}/${slug}`;
  return slug === 'home' ? '/' : `/${slug}`;
}

/**
 * The pages that break the rule of one document each.
 *
 * A page is one row under its own address, with its title, its keywords and
 * its questions, and then as many sections as it has. Returns the pages
 * where that row is missing, is there twice, or carries an anchor, so that
 * the reindex can refuse to call itself done.
 */
export function pagesWithoutOwnDocument(
  documents: Pick<SearchDocument, 'id' | 'page' | 'path'>[],
): string[] {
  const own = new Map<string, number>();
  for (const document of documents) {
    const isPage = document.id === document.page && !document.path.includes('#');
    own.set(document.page, (own.get(document.page) ?? 0) + (isPage ? 1 : 0));
  }
  return [...own].filter(([, count]) => count !== 1).map(([page]) => page);
}

/** The id of one section of one page. */
export function sectionId(page: string, index: number): string {
  return index === 0 ? page : `${page}_s${String(index)}`;
}

/**
 * What a result is called in the filters.
 *
 * The collection name is a database word; this is the reader's. Several
 * collections share one kind on purpose: a reader looking for an article
 * does not care whether it was written as a post or as an opinion.
 */
export const KINDS: Record<string, string> = {
  posts: 'tekst',
  knowledgeBase: 'tekst',
  caseStudies: 'tekst',
  glossary: 'pojam',
  calculators: 'kalkulator',
  documents: 'dokument',
  'code-lists': 'sifarnik',
  courses: 'obuka',
  industries: 'delatnost',
  programs: 'program',
  pages: 'strana',
};

/**
 * The codes inside a text, kept apart so that typo tolerance can be turned
 * off for them. PPP-PD with one letter wrong is a different form, not a
 * near miss, and a search that corrects it answers confidently and wrongly.
 */
export function codesIn(text: string): string {
  const out = new Set<string>();
  for (const raw of text.split(/[^\p{L}\p{N}-]+/u)) {
    const word = raw.trim();
    if (!word || word.length < 2) continue;
    if (looksLikeACode(word)) out.add(fold(word));
  }
  return [...out].join(' ');
}

/** The year a text is about, where its title or opening says one. */
export function yearOf(text: string): number | null {
  const found = /\b(20[2-9]\d)\b/.exec(text);
  return found ? Number(found[1]) : null;
}

/**
 * One row, as the sections a reader would be sent to.
 *
 * A short row is one section. A long one is cut at its headings, and each
 * section carries the page's title as well as its own heading, so a hit
 * reads as "this article, this part of it". Every section carries the same
 * `page`, and the index is told to show one hit per page, so a long article
 * never fills the first screen with itself.
 */
export function toDocuments(
  row: Record<string, unknown>,
  source: Source,
  locale: Locale,
): SearchDocument[] {
  const slug = typeof row.slug === 'string' ? row.slug : '';
  const site = source.site ?? (typeof row.site === 'string' ? (row.site as SiteKey) : null);
  const title = text(row[source.titleField]);
  if (!slug || !site || !title) return [];

  const path = pathOf(source, slug);

  /*
   * An address that redirects is not a page to find.
   *
   * Round 9: `/knjigovodstvo-za/it-i-programiranje` answers 301 to
   * `/racunovodstvo-za-it`, and it was still in the index and still
   * winning, for "frilenser" among others. The row is kept on purpose, so
   * that an old link still works; what it must not do is compete with the
   * page it hands the reader to. Two documents for one page is also two
   * chances for the wrong one to rank.
   *
   * The same for the Liro demo while there is no demo: `/demo` hands the
   * visitor to the enquiry, and an index entry for it would offer a page
   * that nobody can read.
   */
  if (retiredTo(path) !== null) return [];
  if (demoPageRedirects(site, slug)) return [];

  // Copy nobody has read is not something to find, and the mark says which
  // copy that is. The admin's own note is not the mark: almost every seeded
  // row carries one ("pročitati i potvrditi pre objave"), and skipping on it
  // left the index with nothing in it but the calculators and the glossary.
  // What is skipped is a document whose title is still a placeholder, and
  // inside a body the marked paragraphs are dropped exactly as the page
  // drops them, so the index and the page hold the same words.
  if (isUnread(title)) return [];

  // "Pretraga i veze": written by a person, so they carry real weight.
  const rows = (name: string): string =>
    (Array.isArray(row[name]) ? (row[name] as Record<string, unknown>[]) : [])
      .map((one) => String(one.text ?? '').trim())
      .filter(Boolean)
      .join(' \u00b7 ');
  const questions = rows('questions');
  const keywords = rows('keywords');

  const rawExcerpt =
    source.excerptFields.map((field) => text(fieldOf(row, field))).find(Boolean) ?? '';
  const excerpt = isUnread(rawExcerpt) ? '' : rawExcerpt;

  const page = documentId(source.collection, row.id as string | number, locale);
  const common = {
    page,
    collection: source.collection,
    kind: KINDS[source.collection] ?? source.collection,
    site,
    locale,
    title,
    excerpt,
    access: (typeof row.access === 'string' ? row.access : 'public') as AccessLevel,
    updatedAt: typeof row.updatedAt === 'string' ? row.updatedAt : new Date().toISOString(),
  };

  const pieces: { heading: string; anchor: string; body: string }[] = [];
  for (const field of source.bodyFields) {
    const value = fieldOf(row, field);
    // A code list's rows are not prose and have no headings; everything
    // else is cut at its own.
    const cut = source.chunked === false ? [] : sectionsOf(value);
    if (cut.length > 1) {
      /*
       * The page itself, then its sections.
       *
       * Round 10: an article that opens with a heading had no document of
       * its own, only sections, and its keywords and questions sat on the
       * first of them, under an address with an anchor. All five trades
       * were like that. The page is always the first row now: its opening
       * words where it has any before the first heading, and otherwise the
       * title, the summary and what an editor wrote about it.
       */
      const opening = cut[0]!.heading ? null : cut[0]!;
      pieces.push({ heading: '', anchor: '', body: opening?.text ?? '' });
      for (const section of opening ? cut.slice(1) : cut) {
        pieces.push({ heading: section.heading, anchor: section.anchor, body: section.text });
      }
      continue;
    }
    // A plain text field is itself: a code list's rows are pasted in as
    // text, not written in the editor, and that is exactly the thing
    // somebody looking for a code is searching inside. An array of blocks
    // is walked for the words a reader sees.
    const whole =
      typeof value === 'string'
        ? value.trim()
        : Array.isArray(value)
          ? textOfBlocks(value)
          : cut.length === 1
            ? cut[0]!.text
            : plainTextOf(value);

    /*
     * A long page is cut into its blocks, the way an article is cut at its
     * headings.
     *
     * Meilisearch's first ranking rule is how many of the query's words a
     * document holds, so a page that says everything beats a page that
     * says the one thing: "odluka za godišnji popis" matched all four
     * words somewhere on Finansijski direktor, above the document called
     * Odluka o popisu. One passage per block is one passage about one
     * thing. Short pages stay whole, because cutting a hero in three
     * helps nobody and fills the index.
     */
    if (whole) pieces.push({ heading: '', anchor: '', body: whole });

    if (Array.isArray(value) && whole.length > LONG_PAGE) {
      const sections = sectionsOfBlocks(value);
      if (sections.length > 1) {
        for (const section of sections) {
          pieces.push({ heading: section.heading, anchor: section.anchor, body: section.text });
        }
      }
    }
  }

  if (pieces.length === 0) pieces.push({ heading: '', anchor: '', body: '' });

  return pieces.map((piece, index) => {
    // What an editor wrote about the page belongs to the page, not to each
    // of its sections: repeated on every one, a long article would answer a
    // question five times over.
    const own = index === 0 ? [questions, keywords] : [];
    const all = [title, ...own, piece.heading, excerpt, piece.body].filter(Boolean).join('\n');
    return {
      ...common,
      id: sectionId(page, index),
      heading: piece.heading,
      body: piece.body,
      titleStem: stemField([title, ...own].filter(Boolean).join('\n')),
      questions: index === 0 ? questions : '',
      keywords: index === 0 ? keywords : '',
      stem: stemField(all),
      codes: codesIn(all),
      year: yearOf(`${title} ${piece.heading} ${excerpt}`),
      path: piece.anchor ? `${path}#${piece.anchor}` : path,
    };
  });
}

/** The first section of a row, for the callers that want one document. */
export function toDocument(
  row: Record<string, unknown>,
  source: Source,
  locale: Locale,
): SearchDocument | null {
  return toDocuments(row, source, locale)[0] ?? null;
}

function text(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

/** A field by name, or by a dotted path into a group such as `seo.description`. */
function fieldOf(row: Record<string, unknown>, name: string): unknown {
  if (!name.includes('.')) return row[name];
  let here: unknown = row;
  for (const part of name.split('.')) {
    if (!here || typeof here !== 'object') return undefined;
    here = (here as Record<string, unknown>)[part];
  }
  return here;
}

/** Words of a query or a title, folded, for the vocabulary and the suggester. */
export function wordsOf(value: string): string[] {
  return tokens(value).filter((word) => word.length >= 3);
}

/** The exact Latin form of a title, for a prefix match in typeahead. */
export function titleKey(value: string): string {
  return latin(value);
}
