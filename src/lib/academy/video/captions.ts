import { latinToCyrillic } from '@/lib/i18n/transliterate';

/** A WebVTT file starts with its own name, and says so in the first line. */
export function isVtt(text: string): boolean {
  return /^\uFEFF?WEBVTT(?:[ \t\r\n]|$)/.test(text) && text.includes('-->');
}

/**
 * The same captions in Cyrillic.
 *
 * Only what is spoken changes. The header, the notes and the styles, and the
 * line with the times stay as they are: "align:start" in Cyrillic is a line
 * no browser understands, and tags such as <i> are not words either.
 */
export function cyrillicVtt(text: string): string {
  return text
    .split(/(\r?\n(?:[ \t]*\r?\n)+)/)
    .map((block, index) => {
      if (index === 0 || !block.includes('-->')) return block;
      const lines = block.split(/(\r?\n)/);
      const times = lines.findIndex((line) => line.includes('-->'));
      return lines
        .map((line, at) =>
          at <= times
            ? line
            : line
                .split(/(<[^>]*>|&[a-z]+;)/)
                .map((piece, part) => (part % 2 ? piece : latinToCyrillic(piece)))
                .join(''),
        )
        .join('');
    })
    .join('');
}
