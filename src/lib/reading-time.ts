/**
 * Reading time from a Lexical document. Counted at 200 words a minute, which
 * is on the slow side for Serbian prose on purpose: a number that promises
 * less than it takes is the one that annoys nobody.
 */

const WORDS_PER_MINUTE = 200;

export function countWords(node: unknown): number {
  if (!node) return 0;
  if (typeof node === 'string') return node.trim() ? node.trim().split(/\s+/).length : 0;
  if (Array.isArray(node)) return node.reduce((sum, child) => sum + countWords(child), 0);
  if (typeof node === 'object') {
    const entry = node as { text?: unknown; children?: unknown; root?: unknown };
    if (typeof entry.text === 'string') return countWords(entry.text);
    return countWords(entry.children) + countWords(entry.root);
  }
  return 0;
}

export function readingMinutes(document: unknown): number {
  const words = countWords(document);
  if (!words) return 0;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

/** A table of contents is offered above this many words. */
export const TOC_WORD_THRESHOLD = 1200;

export function needsTableOfContents(document: unknown): boolean {
  return countWords(document) > TOC_WORD_THRESHOLD;
}
