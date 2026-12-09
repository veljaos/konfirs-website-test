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
