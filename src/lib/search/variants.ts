import { latinToCyrillic } from '@/lib/i18n/transliterate';
import { stemWord, tokens } from './serbian';

/**
 * The same question, the way people really type it.
 *
 * A search measured only on well-typed questions is measured on the easy
 * half. Of the people who search, some have no diacritics on the keyboard,
 * some mistype, some write in cyrillic, some use a different case ending,
 * and some write a whole sentence. Each of those is a kind of question the
 * search either handles or does not, and each is scored on its own, so a
 * number that looks healthy cannot be hiding one of them.
 *
 * The variants are generated rather than written out, because 185 questions
 * times five would be a thousand lines nobody would keep in step with the
 * content.
 */

export const VARIANTS = [
  'original',
  'bez-kvacica',
  'greske',
  'cirilica',
  'padez',
  'razgovorno',
] as const;

export type Variant = (typeof VARIANTS)[number];

/** č ć → c, š → s, ž → z, đ → dj, and the digraphs with them. */
export function withoutDiacritics(text: string): string {
  return text
    .replaceAll('Dž', 'Dz')
    .replaceAll('dž', 'dz')
    .replaceAll('Đ', 'Dj')
    .replaceAll('đ', 'dj')
    .replaceAll('Č', 'C')
    .replaceAll('č', 'c')
    .replaceAll('Ć', 'C')
    .replaceAll('ć', 'c')
    .replaceAll('Š', 'S')
    .replaceAll('š', 's')
    .replaceAll('Ž', 'Z')
    .replaceAll('ž', 'z');
}

/**
 * One or two typos, the kind a keyboard makes: a letter swapped with its
 * neighbour, or a doubled letter. Deterministic, so a run is comparable
 * with the one before it.
 */
export function withTypos(text: string): string {
  const words = text.split(/(\s+)/);
  // The two longest words, which are the ones a typo actually hurts in: a
  // typo in "da" is not a test of anything.
  const order = words
    .map((word, index) => ({ word, index }))
    .filter((one) => one.word.trim().length >= 6)
    .sort((a, b) => b.word.length - a.word.length)
    .slice(0, 2);

  for (const { word, index } of order) {
    const at = Math.max(1, Math.floor(word.length / 2));
    const letters = [...word];
    const here = letters[at];
    const next = letters[at + 1];
    if (here !== undefined && next !== undefined) {
      letters[at] = next;
      letters[at + 1] = here;
    } else if (here !== undefined) {
      letters.splice(at, 0, here);
    }
    words[index] = letters.join('');
  }
  return words.join('');
}

/** The same question in cyrillic. */
export function inCyrillic(text: string): string {
  return latinToCyrillic(text);
}

/**
 * Another case ending on the words that carry the question.
 *
 * Rather than conjugating properly, which would need a dictionary, each
 * long word is cut to its stem and given a plural-instrumental ending. It
 * is not always a real word, and that is the point: it is what a search has
 * to cope with when somebody writes "o porezima" instead of "porez".
 */
export function inflected(text: string): string {
  return text
    .split(/(\s+)/)
    .map((word) => {
      const bare = word.replace(/[^\p{L}]/gu, '');
      if (bare.length < 6) return word;
      const stem = stemWord(bare.toLowerCase());
      if (stem.length < 4 || stem === bare.toLowerCase()) return word;
      return word.replace(bare, `${stem}ima`);
    })
    .join('');
}

/** The question as somebody would say it out loud. */
export function conversational(text: string): string {
  const bare = text.replace(/\?+$/, '').trim();
  const lower = bare.charAt(0).toLocaleLowerCase('sr-RS') + bare.slice(1);
  // Already a question: it only needs the spoken opening.
  if (/^(kako|šta|sta|koliko|kada|kad|zašto|zasto|da li|ko |gde)/i.test(bare)) {
    return `molim vas, ${lower}?`;
  }
  return `da li mi možete reći ${lower}?`;
}

/** Every form of one question, keyed by what makes it hard. */
export function variantsOf(ask: string): Record<Variant, string> {
  return {
    original: ask,
    'bez-kvacica': withoutDiacritics(ask),
    greske: withTypos(ask),
    cirilica: inCyrillic(ask),
    padez: inflected(ask),
    razgovorno: conversational(ask),
  };
}

/** How many words a variant still shares with the original, as a check. */
export function overlap(a: string, b: string): number {
  const left = new Set(tokens(a));
  const right = tokens(b);
  if (right.length === 0) return 0;
  return right.filter((word) => left.has(word)).length / right.length;
}
