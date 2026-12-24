import { FOREIGN_NAMES, LATIN_IN_SERBIAN, PLAN_NAMES } from '@/lib/names';

/**
 * Serbian script conversion. Serbian is one locale here, written in two
 * scripts: the content is authored in Latin and rendered in Cyrillic on
 * request (`?pismo=cir`). Nothing is stored twice.
 *
 * Latin to Cyrillic is not a character map. `lj`, `nj` and `dž` are single
 * letters in Serbian, except where a prefix ends in the first letter and the
 * stem begins with the second: `nadživeti` is `над-живети`, so it must become
 * `надживети`, not `наџивети`. Those places are listed in SPLIT_STEMS.
 */

const DIGRAPHS: Record<string, string> = {
  lj: 'љ',
  nj: 'њ',
  dž: 'џ',
  Lj: 'Љ',
  Nj: 'Њ',
  Dž: 'Џ',
  LJ: 'Љ',
  NJ: 'Њ',
  DŽ: 'Џ',
  lJ: 'љ',
  nJ: 'њ',
  dŽ: 'џ',
};

const SINGLES: Record<string, string> = {
  a: 'а',
  b: 'б',
  c: 'ц',
  č: 'ч',
  ć: 'ћ',
  d: 'д',
  đ: 'ђ',
  e: 'е',
  f: 'ф',
  g: 'г',
  h: 'х',
  i: 'и',
  j: 'ј',
  k: 'к',
  l: 'л',
  m: 'м',
  n: 'н',
  o: 'о',
  p: 'п',
  r: 'р',
  s: 'с',
  š: 'ш',
  t: 'т',
  u: 'у',
  v: 'в',
  z: 'з',
  ž: 'ж',
  A: 'А',
  B: 'Б',
  C: 'Ц',
  Č: 'Ч',
  Ć: 'Ћ',
  D: 'Д',
  Đ: 'Ђ',
  E: 'Е',
  F: 'Ф',
  G: 'Г',
  H: 'Х',
  I: 'И',
  J: 'Ј',
  K: 'К',
  L: 'Л',
  M: 'М',
  N: 'Н',
  O: 'О',
  P: 'П',
  R: 'Р',
  S: 'С',
  Š: 'Ш',
  T: 'Т',
  U: 'У',
  V: 'В',
  Z: 'З',
  Ž: 'Ж',
};

/**
 * Stems in which `lj`, `nj` or `dž` are two letters, not one. Lowercase, and
 * matched case-insensitively anywhere in a word, so one stem covers every
 * inflected form: `nadživ` covers nadživeti, nadživeo, nadživela, nadživljen.
 * Add to this list rather than special-casing whole words.
 */
export const SPLIT_STEMS: readonly string[] = [
  // n + j
  'injekc',
  'injekt',
  'konjunk',
  'konjug',
  'anjon',
  'vanjezič',
  'tanjug',
  'enjardin',
  // d + ž
  'nadživ',
  'podžanr',
  'nadžnj',
  'predželud',
  'odželj',
  // l + j
  'nadljekar',
];

/**
 * Words kept in Latin even in a Cyrillic rendering: wordmarks and product
 * names. A brand is a picture of a word, not a word.
 */
/**
 * Runs that stay Latin when a page is switched to Cyrillic: product names,
 * formats and header names. The list itself lives in `names.ts`, with the
 * rest of what the platform is allowed to call things, because that is where
 * somebody adding a product will be looking.
 */
export const LATIN_KEPT: readonly string[] = LATIN_IN_SERBIAN;

/**
 * Runs that are never letters of Serbian: URLs, e-mail addresses, HTML
 * entities, the tags of a rich message, and the argument names of an ICU
 * message.
 *
 * The last one matters: a message catalogue is transliterated whole, and
 * `{minutes} min čitanja` must keep its argument name in Latin or next-intl
 * cannot find the value and the whole page fails to render. Only the name is
 * protected, between the brace and the comma or closing brace, so the text
 * inside a plural or select arm is still converted.
 */
const PROTECTED_PATTERNS: readonly RegExp[] = [
  /\bhttps?:\/\/[^\s<>"']+/gi,
  /\b[\w.+-]+@[\w-]+\.[\w.-]+\b/gi,
  /\bwww\.[^\s<>"']+/gi,
  // An address written without its beginning: konfirs.com, apr.gov.rs/upit.
  /\b(?:[a-z0-9-]+\.)+(?:com|rs|net|org)(?:\/[^\s<>"',;]*)?(?![\p{L}\p{N}])/giu,
  /&[a-z]+;|&#\d+;/gi,
  // A mark of ours at the head of a text: `[PLACEHOLDER]`, `[PROVERITI: ...`,
  // `[DEMO]`, `[CENA]`. It is a rule the code reads after the page has been
  // converted, and a `[ДЕМО]` nobody recognised once stood on the Cyrillic
  // home page of Liro Business Apps, with the sentence it was meant to hide.
  /\[[A-ZČĆŽŠĐ]{4,}/g,
  // The tag names of a rich message. `t.rich('consentLabel', { privacy })`
  // matches the tag by name, so a transliterated `<privacy>` is an unmatched
  // closing tag and the whole page fails to render. Only the tag is
  // protected; the words between the tags are reading matter and are
  // converted like any others.
  /<\/?[A-Za-z][A-Za-z0-9_-]*>/g,
  // ICU. The order is the point: each pattern recognises its run by a
  // character that a later pattern may protect, so the ones that look
  // forward come first.
  // An arm keyword, recognised by the `{` that opens the arm.
  /\b(?:one|few|many|other|zero|two)\s*(?=\{)/g,
  /=\d+\s*(?=\{)/g,
  // The argument name, recognised by the `,` or `}` after it.
  /\{\s*[A-Za-z_][A-Za-z0-9_]*\s*(?=[},])/g,
  // What the argument is formatted as.
  /,\s*(?:plural|select|selectordinal|number|date|time|ordinal)\b/gi,
  /,\s*(?:integer|currency|percent|short|long|full|medium)\b/gi,
];

const PLACEHOLDER_OPEN = '\u0001';
const PLACEHOLDER_CLOSE = '\u0002';

function protectRuns(input: string, extra: readonly string[]): { text: string; kept: string[] } {
  const kept: string[] = [];
  let text = input;

  const hide = (match: string): string => {
    const index = kept.push(match) - 1;
    return `${PLACEHOLDER_OPEN}${index}${PLACEHOLDER_CLOSE}`;
  };

  for (const pattern of PROTECTED_PATTERNS) {
    text = text.replace(pattern, hide);
  }

  for (const word of extra) {
    // Word boundaries that respect Serbian letters: a protected word must not
    // be matched inside a longer Latin word.
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])(${escaped})(?![\\p{L}\\p{N}])`, 'giu');
    text = text.replace(pattern, (_m, before: string, hit: string) => `${before}${hide(hit)}`);
  }

  for (const plan of PLAN_NAMES) {
    const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])(${plan.source})(?![\\p{L}\\p{N}])`, 'gu');
    text = text.replace(pattern, (_m, before: string, hit: string) => `${before}${hide(hit)}`);
  }

  // A foreign name in a case other than the nominative. The name stays as it
  // is written and the ending is Serbian, joined with the hyphen the
  // orthography asks for: `u Metabaseu` is `у Metabase-у`, not `у Метабасеу`.
  for (const word of FOREIGN_NAMES) {
    const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])(${word})-?(a|u|om|em)(?![\\p{L}\\p{N}])`, 'gu');
    text = text.replace(
      pattern,
      (_m, before: string, hit: string, ending: string) => `${before}${hide(hit)}-${ending}`,
    );
  }

  return { text, kept };
}

function restoreRuns(text: string, kept: string[]): string {
  if (kept.length === 0) return text;
  return text.replace(
    new RegExp(`${PLACEHOLDER_OPEN}(\\d+)${PLACEHOLDER_CLOSE}`, 'g'),
    (_m, index: string) => kept[Number(index)] ?? '',
  );
}

/**
 * Positions at which a digraph must be read as two letters, because the
 * position falls inside one of SPLIT_STEMS.
 */
function splitPositions(text: string): Set<number> {
  const lowered = text.toLowerCase();
  const positions = new Set<number>();

  for (const stem of SPLIT_STEMS) {
    const digraphIndex = findDigraphIndex(stem);
    if (digraphIndex < 0) continue;
    let from = 0;
    for (;;) {
      const at = lowered.indexOf(stem, from);
      if (at < 0) break;
      positions.add(at + digraphIndex);
      from = at + 1;
    }
  }

  return positions;
}

function findDigraphIndex(stem: string): number {
  for (const pair of ['lj', 'nj', 'dž']) {
    const at = stem.indexOf(pair);
    if (at >= 0) return at;
  }
  return -1;
}

/** Serbian Latin to Serbian Cyrillic. */
export function latinToCyrillic(
  input: string,
  options: { keepLatin?: readonly string[] } = {},
): string {
  if (!input) return input;

  const keep = options.keepLatin ?? LATIN_KEPT;
  const { text, kept } = protectRuns(input, keep);
  const splits = splitPositions(text);

  let out = '';
  for (let i = 0; i < text.length;) {
    const pair = text.slice(i, i + 2);
    const digraph = DIGRAPHS[pair];
    if (digraph && !splits.has(i)) {
      out += digraph;
      i += 2;
      continue;
    }
    const char = text[i] as string;
    out += SINGLES[char] ?? char;
    i += 1;
  }

  return restoreRuns(out, kept);
}

const CYRILLIC_TO_LATIN: Record<string, string> = {
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  ђ: 'đ',
  е: 'e',
  ж: 'ž',
  з: 'z',
  и: 'i',
  ј: 'j',
  к: 'k',
  л: 'l',
  љ: 'lj',
  м: 'm',
  н: 'n',
  њ: 'nj',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  ћ: 'ć',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'c',
  ч: 'č',
  џ: 'dž',
  ш: 'š',
  А: 'A',
  Б: 'B',
  В: 'V',
  Г: 'G',
  Д: 'D',
  Ђ: 'Đ',
  Е: 'E',
  Ж: 'Ž',
  З: 'Z',
  И: 'I',
  Ј: 'J',
  К: 'K',
  Л: 'L',
  Љ: 'Lj',
  М: 'M',
  Н: 'N',
  Њ: 'Nj',
  О: 'O',
  П: 'P',
  Р: 'R',
  С: 'S',
  Т: 'T',
  Ћ: 'Ć',
  У: 'U',
  Ф: 'F',
  Х: 'H',
  Ц: 'C',
  Ч: 'Č',
  Џ: 'Dž',
  Ш: 'Š',
};

/** Serbian Cyrillic to Serbian Latin. Diacritics are kept. */
export function cyrillicToLatin(input: string): string {
  if (!input) return input;
  let out = '';
  for (const char of input) {
    const mapped = CYRILLIC_TO_LATIN[char];
    if (mapped === undefined) {
      out += char;
      continue;
    }
    // Љ before a lower-case letter is Lj, between capitals it is LJ. The
    // caller cannot know, so follow the next character.
    out += mapped;
  }
  return out.replace(/(Lj|Nj|Dž)(?=\p{Lu})/gu, (m) => m.toUpperCase());
}

/**
 * The form a search index and a search query are both reduced to: Latin
 * letters, lower case, diacritics kept (`fold` in lib/search/serbian.ts takes those).
 * "порез", "Porez" and "POREZ" all reduce to "porez".
 */
export function toSearchLatin(input: string): string {
  return cyrillicToLatin(input).toLowerCase();
}

/** Both scripts of a string, for indexing a field once and finding it either way. */
export function bothScripts(input: string): string {
  const latin = cyrillicToLatin(input);
  return `${latin} ${latinToCyrillic(latin)}`;
}
