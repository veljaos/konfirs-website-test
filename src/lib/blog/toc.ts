/**
 * Headings, for a table of contents and for the anchors it points at.
 *
 * The same id has to be produced twice: once here, when the list of links is
 * built, and once in the renderer, when the heading itself is written out.
 * Both walk the document in order and both ask `headingId` for the id, so a
 * document with two headings called "Primer" gets `primer` and `primer-2` in
 * the list and the very same two in the body.
 */

import { slugify } from '@/lib/slug';

export interface TocEntry {
  id: string;
  text: string;
  level: 2 | 3;
}

/** The text of a heading node, with its inline formatting flattened away. */
export function nodeText(node: unknown): string {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(nodeText).join('');
  if (typeof node === 'object') {
    const entry = node as { text?: unknown; children?: unknown };
    if (typeof entry.text === 'string') return entry.text;
    return nodeText(entry.children);
  }
  return '';
}

/**
 * An id for a heading, unique within one document.
 *
 * `seen` is the caller's counter: pass the same map through one walk and the
 * second "Primer" becomes `primer-2`. A heading whose text slugifies to
 * nothing (a lone number, say) falls back to its position.
 */
export function headingId(text: string, seen: Map<string, number>): string {
  const base = slugify(text) || `odeljak-${seen.size + 1}`;
  const count = (seen.get(base) ?? 0) + 1;
  seen.set(base, count);
  return count === 1 ? base : `${base}-${count}`;
}

interface HeadingNode {
  type?: unknown;
  tag?: unknown;
  children?: unknown;
}

/** Every h2 and h3 of a Lexical document, in order. */
export function tableOfContents(editorState: unknown): TocEntry[] {
  const out: TocEntry[] = [];
  const seen = new Map<string, number>();

  walk(editorState, (node) => {
    if (node.type !== 'heading') return;
    const tag = node.tag;
    if (tag !== 'h2' && tag !== 'h3') return;
    const text = nodeText(node.children).trim();
    if (!text) return;
    out.push({ id: headingId(text, seen), text, level: tag === 'h2' ? 2 : 3 });
  });

  return out;
}

function walk(value: unknown, visit: (node: HeadingNode) => void): void {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) {
    for (const item of value) walk(item, visit);
    return;
  }
  const node = value as HeadingNode & { root?: unknown };
  if (node.type) visit(node);
  if (node.root) walk(node.root, visit);
  if (node.children) walk(node.children, visit);
}
