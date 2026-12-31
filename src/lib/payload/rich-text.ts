/**
 * Lexical documents built in code: for the seed, and for the sample sections
 * on the development-only block gallery. Payload's editor writes the same
 * shape; this is the smallest subset of it that renders.
 */
import { readLegal, spans } from '../legal/text';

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

const node = (type: string, children: unknown[], more: Record<string, unknown> = {}) => ({
  type,
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  ...more,
  children,
});

/** A line with `**words**` and `[words](/address)` in it, as Lexical has them. */
function inline(line: string): Record<string, unknown>[] {
  const words = (text: string): Record<string, unknown>[] =>
    text
      .split('**')
      .map((part, at) => ({ part, bold: at % 2 === 1 }))
      .filter(({ part }) => part)
      .map(({ part, bold }) => ({
        type: 'text',
        detail: 0,
        format: bold ? 1 : 0,
        mode: 'normal',
        style: '',
        text: part,
        version: 1,
      }));
  return spans(line).flatMap((span) =>
    span.href
      ? [
          node('link', words(span.text), {
            version: 3,
            fields: {
              linkType: 'custom',
              url: span.href,
              newTab: !span.href.startsWith('/'),
            },
          }),
        ]
      : words(span.text),
  );
}

/**
 * A Lexical document from a text written the way the legal texts are:
 * `## ` starts a heading, an empty line a paragraph, `- ` a list. A table
 * has no place in the editor, so one here is a mistake and says so.
 */
export function richTextFromDraft(source: string): Record<string, unknown> {
  const children: Record<string, unknown>[] = [];
  for (const part of source.trim().split(/^(?=## )/m)) {
    const [, heading, body] = part.match(/^## (.+)\n?([\s\S]*)$/) ?? [null, '', part];
    if (heading) children.push(node('heading', inline(heading.trim()), { tag: 'h2' }));
    for (const block of readLegal(body ?? '')) {
      if (block.kind === 'table') throw new Error('A table cannot be put into rich text.');
      if (block.kind === 'text')
        children.push(node('paragraph', inline(block.text), { textFormat: 0 }));
      else
        children.push(
          node(
            'list',
            block.items.map((item, at) => node('listitem', inline(item), { value: at + 1 })),
            { listType: 'bullet', tag: 'ul', start: 1 },
          ),
        );
    }
  }
  return { root: node('root', children) };
}
