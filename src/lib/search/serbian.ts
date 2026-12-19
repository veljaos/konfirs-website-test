import { cyrillicToLatin } from '@/lib/i18n/transliterate';

/**
 * Serbian, reduced to something an index can match on.
 *
 * Three problems, in order.
 *
 * **Two scripts.** A reader types either, and the same word must match. So
 * everything is transliterated to Latin first.
 *
 * **Diacritics.** People type "cacak" for "Čačak" and "djak" for "đak", and
 * a keyboard without them is the normal case on a phone. So every token has
 * two forms: the exact one, with the diacritics, and the folded one, where
 * č and ć become c, š becomes s, ž becomes z, đ and dž become dj and dz.
 * "dj" and "đ" meet in the folded form, which is the whole point: a reader
 * who types "predjite" and an article that says "pređite" are the same word.
 *
 * **Inflection.** Serbian declines everything: porez, poreza, porezu,
 * porezom, porezi, poreza, porezima; zarada, zarade, zaradi, zaradu,
 * zaradom. Meilisearch has no Serbian stemmer, and a search that cannot see
 * through a case ending finds half of what it should.
 *
 * What is here is a stemmer of our own, written from the endings themselves
 * rather than lifted from a package: it is a few dozen rules, it runs in
 * microseconds, it needs no second service and no model, and it carries no
 * licence question. CLASSLA, the obvious alternative, is a Stanza model: it
 * is far more accurate on ambiguous forms, and it wants about a gigabyte of
 * memory and tens of milliseconds a sentence, on a server that already gives
 * 1.6 GB of its 4 to the embedding model. The accuracy it buys is not worth
 * what it costs here, and the measurement is in docs/SEARCH.md.
 *
 * It is a stemmer, not a lemmatiser: it answers with a stem that is often
 * not a word, which is all an index needs, because the query is stemmed by
 * the same code.
 */

/** č ć → c, š → s, ž → z, đ → dj, dž → dz. Lower case, NFC. */
export function fold(input: string): string {
  if (!input) return '';
  return cyrillicToLatin(input.normalize('NFC'))
    .toLowerCase()
    .replaceAll('dž', 'dz')
    .replaceAll('đ', 'dj')
    .replaceAll('č', 'c')
    .replaceAll('ć', 'c')
    .replaceAll('š', 's')
    .replaceAll('ž', 'z');
}

/** The exact Latin form: both scripts meet, diacritics kept. */
export function latin(input: string): string {
  return cyrillicToLatin((input ?? '').normalize('NFC')).toLowerCase();
}

/** Words, as the index and the query both cut them. */
export function tokens(input: string): string[] {
  return fold(input)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

/**
 * A code is matched letter for letter.
 *
 * PPP-PD, PP ODO, PIB, a year, an article number: one wrong character in any
 * of these is a different thing, not a typo, and a search that corrects it
 * finds the wrong answer confidently. Anything that is all digits, or holds
 * a digit, or is a short all-capitals word, is treated as a code.
 */
export function looksLikeACode(word: string): boolean {
  if (!word) return false;
  if (/\d/.test(word)) return true;
  const bare = word.replace(/[^\p{L}]/gu, '');
  return bare.length >= 2 && bare.length <= 6 && bare === bare.toUpperCase() && /\p{L}/u.test(bare);
}

/**
 * The endings, longest first.
 *
 * Order matters: "ovima" has to be tried before "ima", or the stem keeps an
 * "ov" that the nominative does not have. Everything here is written in the
 * folded alphabet, because that is what the stemmer is handed.
 */
const SUFFIXES: string[] = [
  // Nouns and adjectives, plural and the longer cases.
  'ovima',
  'evima',
  'ovanja',
  'ivanja',
  'ijama',
  'ijima',
  'ijem',
  'ijeg',
  'ijih',
  'ijim',
  'ima',
  'ama',
  'ome',
  'oga',
  'ogu',
  'omu',
  'ovi',
  'evi',
  'ove',
  'eve',
  'ova',
  'eva',
  'ima',
  // Verbs: the infinitive and the common personal endings.
  'ivati',
  'ovati',
  'avati',
  'njavati',
  'ujemo',
  'ujete',
  'ujes',
  'uju',
  'ujem',
  'isati',
  'irati',
  'ljaju',
  'ljati',
  'ljen',
  'ismo',
  'iste',
  'asmo',
  'aste',
  'jemo',
  'jete',
  'cemo',
  'cete',
  'ces',
  'ati',
  'iti',
  'eti',
  'uti',
  'ste',
  'smo',
  'sam',
  'su',
  // Adjectives and participles.
  'anje',
  'enje',
  'ost',
  'osti',
  'stvo',
  'stva',
  'stvu',
  'ski',
  'ska',
  'sko',
  'ske',
  'skog',
  'skom',
  'skih',
  'skim',
  'cki',
  'cka',
  'cko',
  'nih',
  'nim',
  'nom',
  'nog',
  'noj',
  'ni',
  'na',
  'no',
  'ne',
  'nu',
  // The short case endings, last, so a longer one is never cut in two.
  'ama',
  'ima',
  'om',
  'em',
  'im',
  'ih',
  'og',
  'ej',
  'ju',
  'je',
  'ja',
  'ma',
  'mi',
  'li',
  'la',
  'lo',
  'le',
  'a',
  'e',
  'i',
  'o',
  'u',
];

/**
 * How short a stem may get.
 *
 * Below this the stem stops telling words apart: "rok" and "rokovi" should
 * meet, but "ra" would meet half the dictionary. Three letters is the floor,
 * and an ending that would cut below it is not cut at all, which is why
 * "ima" and "ste" come out whole.
 */
const KEEP = 3;

const cache = new Map<string, string>();

/** One folded word, reduced to its stem. */
export function stemWord(word: string): string {
  if (!word) return '';
  if (looksLikeACode(word)) return word;

  const cached = cache.get(word);
  if (cached !== undefined) return cached;

  let stem = word;
  for (const suffix of SUFFIXES) {
    if (!stem.endsWith(suffix)) continue;
    const cut = stem.slice(0, stem.length - suffix.length);
    if (cut.length < KEEP) continue;
    stem = cut;
    break;
  }

  // Palatalisation is deliberately not undone. "Ruka" does become "ruci",
  // and undoing it would bring the two together; but the same rule turns
  // "porez" into "poreg" and "nalaz" into "nalag", and a stem that is wrong
  // for a common word costs far more than one that is missing for a rare
  // one.

  // Cheap enough to keep, bounded so a long run of odd words cannot grow it
  // without limit.
  if (cache.size > 50_000) cache.clear();
  cache.set(word, stem);
  return stem;
}

/** A whole text, as stems, with the duplicates kept out. */
export function stems(input: string): string[] {
  const out = new Set<string>();
  for (const word of tokens(input)) out.add(stemWord(word));
  return [...out];
}

/** The stem field an index holds beside the text itself. */
export function stemField(input: string): string {
  return stems(input).join(' ');
}

/**
 * The words a question is built of, which the answer never contains.
 *
 * They are dropped from the lexical query, where they only pull common
 * documents up, and kept for the semantic half, where the shape of the
 * question is part of what is being matched.
 */
export const QUESTION_WORDS = new Set([
  'ko',
  'sta',
  'koliko',
  'kada',
  'kad',
  'kako',
  'gde',
  'zasto',
  'cemu',
  'cega',
  'ciji',
  'koji',
  'koja',
  'koje',
  'kojim',
  'da',
  'li',
  'je',
  'li',
  'mogu',
  'moze',
  'li',
  'treba',
  'li',
  'moram',
  'moramo',
  'morate',
  'smem',
  'smemo',
  'znaci',
  'postoji',
  'ima',
  'imam',
  'imate',
  'hocu',
  'hoce',
  'zelim',
  'zelite',
  'molim',
  'molimo',
  'me',
  'mi',
  'vi',
  'vam',
  'nam',
  'se',
  'su',
  'sam',
  'si',
  'bi',
  'bih',
  'biti',
  'u',
  'na',
  'za',
  'od',
  'do',
  'iz',
  'sa',
  's',
  'o',
  'po',
  'pri',
  'pre',
  'posle',
  'bez',
  'kroz',
  'nad',
  'pod',
  'uz',
  'i',
  'a',
  'ili',
  'ali',
  'pa',
  'te',
  'ne',
  'to',
  'ovo',
  'ono',
  'taj',
  'ta',
  'tu',
  'tako',
  'samo',
  'jos',
  'vec',
  'kao',
  'ako',
]);

/** A year a query names, which the answer should be about. */
export function yearIn(query: string): number | null {
  const found = /\b(20[2-9]\d)\b/.exec(query);
  return found ? Number(found[1]) : null;
}

/**
 * What goes to the lexical index: the question's scaffolding taken away, so
 * the rare words are what is matched on. If nothing is left — somebody typed
 * "kako" and nothing else — the query is handed on whole rather than empty.
 */
export function lexicalQuery(query: string): string {
  const kept = tokens(query).filter((word) => !QUESTION_WORDS.has(word));
  return kept.length ? kept.join(' ') : fold(query);
}
