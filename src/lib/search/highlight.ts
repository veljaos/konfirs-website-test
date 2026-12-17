/**
 * The part of a passage worth printing, with the matching words marked.
 *
 * The semantic half returns the whole chunk, which is a few paragraphs: too
 * much to print under a title. What a reader wants is the sentence that made
 * it a hit, and a line either side of it.
 *
 * Matching is done on the folded text — latinica and cyrillic, with and
 * without diacritics, all the same — so "cevapi" marks "ćevapi" and a
 * question typed in cyrillic marks a latinica article.
 */

/**
 * One letter to one letter, lower case, no diacritics, both scripts.
 *
 * Deliberately not `toSearchLatin`, which is the right fold for an index and
 * the wrong one here: it turns њ into "nj", so a position in the folded
 * string is no longer a position in the original, and a mark lands a
 * character to the left for every digraph before it. Here each character
 * maps to exactly one, so the two strings stay in step. "њ" folding to "n"
 * is lossy, and for marking a word it costs nothing.
 */
const FOLD: Record<string, string> = {
  č: 'c',
  ć: 'c',
  ž: 'z',
  š: 's',
  đ: 'd',
  а: 'a',
  б: 'b',
  в: 'v',
  г: 'g',
  д: 'd',
  ђ: 'd',
  е: 'e',
  ж: 'z',
  з: 'z',
  и: 'i',
  ј: 'j',
  к: 'k',
  л: 'l',
  љ: 'l',
  м: 'm',
  н: 'n',
  њ: 'n',
  о: 'o',
  п: 'p',
  р: 'r',
  с: 's',
  т: 't',
  ћ: 'c',
  у: 'u',
  ф: 'f',
  х: 'h',
  ц: 'c',
  ч: 'c',
  џ: 'd',
  ш: 's',
};

export function fold(text: string): string {
  let out = '';
  for (const letter of text.toLowerCase()) out += FOLD[letter] ?? letter;
  return out;
}

export interface Marked {
  text: string;
  /** Is this run one of the words that were searched for? */
  hit: boolean;
}

/** The words worth marking: two letters or more, duplicates dropped. */
export function termsOf(query: string): string[] {
  const words = fold(query)
    .split(/[^0-9a-z]+/)
    .filter((word) => word.length >= 3);
  return [...new Set(words)];
}

/**
 * A window of about `length` characters around the first match, cut on word
 * boundaries, with an ellipsis where text was taken off either end.
 */
export function windowAround(passage: string, query: string, length = 260): string {
  const text = passage.replace(/\s+/g, ' ').trim();
  if (text.length <= length) return text;

  const folded = fold(text);
  const terms = termsOf(query);
  let at = -1;
  for (const term of terms) {
    const found = folded.indexOf(term);
    if (found >= 0 && (at < 0 || found < at)) at = found;
  }
  if (at < 0) return `${text.slice(0, length).trimEnd()}…`;

  let start = Math.max(0, at - Math.floor(length / 3));
  if (start > 0) {
    const space = text.indexOf(' ', start);
    start = space >= 0 && space - start < 20 ? space + 1 : start;
  }
  const end = Math.min(text.length, start + length);
  return `${start > 0 ? '…' : ''}${text.slice(start, end).trim()}${end < text.length ? '…' : ''}`;
}

/**
 * The runs of a string, each saying whether it is one of the search's words.
 *
 * Returned as data rather than as HTML, because building HTML here would
 * mean trusting a string into `dangerouslySetInnerHTML`, and a passage comes
 * from the database.
 */
export function mark(text: string, query: string): Marked[] {
  const terms = termsOf(query);
  if (terms.length === 0) return [{ text, hit: false }];

  const folded = fold(text);
  // Folding is character for character, so an index in the folded string is
  // the same index in the original. The one assumption this rests on, and
  // the reason `foldForSearch` must never add or drop a character.
  const marks: boolean[] = new Array<boolean>(text.length).fill(false);
  for (const term of terms) {
    let at = folded.indexOf(term);
    while (at >= 0) {
      for (let index = at; index < at + term.length && index < marks.length; index += 1) {
        marks[index] = true;
      }
      at = folded.indexOf(term, at + term.length);
    }
  }

  const runs: Marked[] = [];
  let current = '';
  let hit = marks[0] ?? false;
  for (let index = 0; index < text.length; index += 1) {
    const here = marks[index] ?? false;
    if (here !== hit) {
      if (current) runs.push({ text: current, hit });
      current = '';
      hit = here;
    }
    current += text[index];
  }
  if (current) runs.push({ text: current, hit });
  return runs;
}
