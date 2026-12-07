/**
 * Lexical documents built in code: for the seed, and for the sample sections
 * on the development-only block gallery. Payload's editor writes the same
 * shape; this is the smallest subset of it that renders.
 */

/** A Lexical document from plain paragraphs, for seeded prose. */
export function richText(paragraphs: string[]): Record<string, unknown> {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        textFormat: 0,
        children: [
          {
            type: 'text',
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text,
            version: 1,
          },
        ],
      })),
    },
  };
}

/** A heading followed by paragraphs, for a longer seeded body. */
export function richTextWithHeadings(
  blocks: { heading?: string; paragraphs: string[] }[],
): Record<string, unknown> {
  const children: Record<string, unknown>[] = [];

  for (const block of blocks) {
    if (block.heading) {
      children.push({
        type: 'heading',
        tag: 'h2',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        children: [
          {
            type: 'text',
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text: block.heading,
            version: 1,
          },
        ],
      });
    }
    for (const text of block.paragraphs) {
      children.push({
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        textFormat: 0,
        children: [
          { type: 'text', detail: 0, format: 0, mode: 'normal', style: '', text, version: 1 },
        ],
      });
    }
  }

  return { root: { type: 'root', format: '', indent: 0, version: 1, direction: 'ltr', children } };
}
