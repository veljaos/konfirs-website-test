import { latinToCyrillic } from '@/lib/i18n/transliterate';
import englishWords from './drawing-texts.en.json';
import type { PictureVersion } from './manifest';

/** The words inside the drawings, in English. The keys are the Latin text. */
const ENGLISH: Readonly<Record<string, string>> = englishWords;

/**
 * Prepares a drawing for being inlined in the page.
 *
 * The file carries its own pixel size on the root element; the page decides
 * how big the drawing is, so that size is taken off the root and replaced
 * with `100%`. Nothing else is touched. An earlier version ran the same
 * replacement over the whole file, which also emptied every `<rect>` and
 * every nested `<svg>`: a rectangle without a width is a rectangle you
 * cannot see, and that is how the bars, the cards and the sheets vanished
 * out of five drawings at once.
 */

/** The index of the `>` that closes the tag starting at `start`, quotes respected. */
function endOfTag(raw: string, start: number): number {
  let quote: string | null = null;
  for (let i = start; i < raw.length; i += 1) {
    const char = raw[i];
    if (quote !== null) {
      if (char === quote) quote = null;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === '>') {
      return i;
    }
  }
  return -1;
}

const SIZE_ATTRIBUTE = /\s(?:width|height|preserveAspectRatio)\s*=\s*(?:"[^"]*"|'[^']*')/g;

export function prepareSvg(raw: string): string {
  const body = raw.replace(/<\?xml[^>]*\?>/g, '');
  const start = body.indexOf('<svg');
  if (start === -1) return body;
  const end = endOfTag(body, start);
  if (end === -1) return body;

  const root = body
    .slice(start, end + 1)
    .replace(SIZE_ATTRIBUTE, '')
    .replace('<svg', '<svg width="100%" height="100%" preserveAspectRatio="xMidYMid meet"');

  return body.slice(0, start) + root + body.slice(end + 1);
}

/** What a word in a drawing needs when it is longer than the Latin one. */
interface Fit {
  /** A smaller type, on that one line only. */
  size?: number;
  /** Two lines instead of one, the second under the first. */
  lines?: readonly string[];
}

/**
 * The lines that run over in Cyrillic, by the Latin text they stand for.
 * Cyrillic letters are wider than Outfit's, and these four had no room left.
 */
const FIT: Readonly<Record<string, Fit>> = {
  // DOK-N01, the conclusion.
  'Tri od deset proizvoda gube novac posle svih troškova.': { size: 11.5 },
  // DOK-W02, the heading of the document.
  'Rešenje o registraciji': { size: 14 },
  // LINIJA-W01, cut at the left edge.
  'Stari knjigovođa': { lines: ['Stari', 'knjigovođa'] },
  // BROJ-N02, the last line.
  'Najverovatnije oko 20 mil., ali u 7 od 100 ishoda ispod praga.': { size: 10.5 },
};

const escapeText = (text: string) =>
  text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

/**
 * The words of a drawing in another version of the site.
 *
 * A drawing is inlined, so its words are text and not outlines, and they
 * need no second file: Cyrillic is converted, English is looked up. A word
 * nobody has translated stays as it was drawn, the same as a missing
 * picture falls back to the Latin one.
 */
export function wordsInVersion(svg: string, version: PictureVersion): string {
  if (version === 'lat') return svg;
  return svg.replace(
    /(<text\b[^>]*>)([^<]*)(<\/text>)/g,
    (whole, open: string, raw: string, close: string) => {
      const latin = raw.trim();
      if (!/\p{L}/u.test(latin) && !(latin in ENGLISH)) return whole;
      if (version === 'en') return open + escapeText(ENGLISH[latin] ?? latin) + close;

      const fit = FIT[latin];
      const sized = fit?.size
        ? open.replace(/font-size="[^"]*"/, `font-size="${String(fit.size)}"`)
        : open;
      if (!fit?.lines) return sized + escapeText(latinToCyrillic(latin)) + close;
      const x = /\sx="([^"]*)"/.exec(open)?.[1] ?? '0';
      const lines = fit.lines.map(
        (line, index) =>
          `<tspan x="${x}" dy="${index === 0 ? '0' : '1.2em'}">${escapeText(latinToCyrillic(line))}</tspan>`,
      );
      return sized + lines.join('') + close;
    },
  );
}
