import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext';
import { headingId, nodeText } from '@/lib/blog/toc';
import { publicRichText } from '@/lib/blocks/placeholders';

/**
 * A long text, cut at its headings.
 *
 * A reader who searches for "prag za PDV" and lands at the top of a four
 * thousand word article has been given a page, not an answer. Cut at the
 * headings, each section becomes a hit of its own, with the heading above it
 * and the anchor the page already writes for that heading, so the link opens
 * at the paragraph the words are in.
 *
 * The anchors are not invented here: `headingId` is the same function the
 * renderer and the table of contents use, walked in the same order, so the
 * id in the index is the id in the page.
 */

export interface Section {
  /** The heading above this text, empty for the opening section. */
  heading: string;
  /** The id the page gives that heading, empty for the opening section. */
  anchor: string;
  text: string;
}

interface Node {
  type?: unknown;
  tag?: unknown;
  children?: unknown;
  root?: unknown;
}

/**
 * The sections of one Lexical document.
 *
 * Only h2 and h3 cut: a document's own title is not inside it, and h4 is
 * usually a label inside a paragraph rather than a place a reader would be
 * sent to.
 */
export function sectionsOf(value: unknown): Section[] {
  const cleaned = safeClean(value);
  if (!cleaned) return [];

  const root = (cleaned as { root?: { children?: unknown } }).root;
  const children = Array.isArray(root?.children) ? (root.children as Node[]) : [];
  if (children.length === 0) return [];

  const seen = new Map<string, number>();
  const out: Section[] = [];
  let current: Section = { heading: '', anchor: '', text: '' };
  let buffer: Node[] = [];

  const flush = () => {
    const text = plain(buffer);
    if (text) out.push({ ...current, text });
    buffer = [];
  };

  for (const node of children) {
    const tag = node.tag;
    if (node.type === 'heading' && (tag === 'h2' || tag === 'h3')) {
      const heading = nodeText(node.children).trim();
      // The id is asked for whether or not the heading ends up carrying a
      // section, because the renderer asks for it too, and the counter has
      // to run the same way in both.
      const anchor = heading ? headingId(heading, seen) : '';
      flush();
      current = { heading, anchor, text: '' };
      continue;
    }
    buffer.push(node);
  }
  flush();

  return out;
}

/** One document's text, whole, for the collections that are not cut up. */
export function plainTextOf(value: unknown): string {
  const cleaned = safeClean(value);
  if (!cleaned) return '';
  try {
    return convertLexicalToPlaintext({ data: cleaned as never }).trim();
  } catch {
    return '';
  }
}

/** The same filter the page uses, so a hidden paragraph is not indexed. */
function safeClean(value: unknown): unknown {
  if (!value || typeof value !== 'object') return null;
  try {
    return publicRichText(value as never, false) ?? null;
  } catch {
    return null;
  }
}

function plain(nodes: Node[]): string {
  if (nodes.length === 0) return '';
  try {
    return convertLexicalToPlaintext({
      data: { root: { type: 'root', children: nodes } } as never,
    }).trim();
  } catch {
    return nodes
      .map((node) => nodeText(node.children))
      .join('\n')
      .trim();
  }
}
