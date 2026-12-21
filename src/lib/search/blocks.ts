import { plainTextOf } from './sections';
import { PLACEHOLDER_MARK } from '@/lib/blocks/placeholders';

/**
 * The words on a page built from blocks.
 *
 * Most of konfirs.com is not an article: it is a hero, a few value cards, a
 * process line, a price list and an FAQ. Until now the index held those
 * pages' titles and nothing else, so "koliko košta Liro" could not find the
 * Liro cenovnik: the word "košta" is on the page, in a block, and the index
 * had never seen it.
 *
 * So every block is walked and every piece of reader-facing text taken out
 * of it, whatever the block is. It is deliberately generic rather than a
 * list of block types: a new block type is a thing somebody will write
 * words into, and a search that has to be taught about each one is a search
 * that silently stops covering the newest pages.
 *
 * What is not taken: anything that is not text a reader sees. Slugs, ids,
 * icon names, image keys, colours, flags and numbers of their own. The
 * rule is the key's name, because that is the only thing that says what a
 * string is for.
 */

/** Keys that hold something a reader reads. */
const READABLE = new Set([
  'title',
  'heading',
  'subtitle',
  'lead',
  'intro',
  'text',
  'body',
  'label',
  'name',
  'term',
  'question',
  'answer',
  'summary',
  'description',
  'note',
  'caption',
  'quote',
  'author',
  'role',
  'value',
  'detail',
  'line',
  'item',
  'point',
  'price',
  'period',
  'badge',
  'eyebrow',
  'kicker',
  'cta',
  'hint',
  'alt',
]);

/** Keys that never hold reader text, whatever they contain. */
const NEVER = new Set([
  'id',
  'blockType',
  'blockName',
  '_key',
  'slug',
  'href',
  'url',
  'to',
  'icon',
  'tone',
  'variant',
  'style',
  'colour',
  'color',
  'asset',
  'image',
  'media',
  'code',
  'kind',
  'type',
  'site',
  'locale',
  'anchor',
]);

/**
 * Lexical rich text inside a block, recognised by its shape rather than by
 * the field's name: a value with a `root` that has `children` is an editor
 * document, whatever it is called.
 */
function isRichText(value: unknown): boolean {
  if (!value || typeof value !== 'object') return false;
  const root = (value as { root?: unknown }).root;
  return Boolean(root && typeof root === 'object' && 'children' in (root as object));
}

/** The reader-facing text of one block tree, in the order it is written. */
export function textOfBlocks(value: unknown): string {
  const out: string[] = [];
  walk(value, out, 0);
  return out
    .map((line) => line.trim())
    .filter(Boolean)
    .join('\n');
}

function walk(value: unknown, out: string[], depth: number): void {
  // A page is a few dozen blocks, not a tree of unknown depth; the cap is
  // there so a cycle in the data cannot hang a reindex.
  if (depth > 12 || value === null || value === undefined) return;

  if (Array.isArray(value)) {
    for (const item of value) walk(item, out, depth + 1);
    return;
  }

  if (typeof value !== 'object') return;

  if (isRichText(value)) {
    const text = plainTextOf(value);
    if (text) out.push(text);
    return;
  }

  for (const [key, inner] of Object.entries(value as Record<string, unknown>)) {
    if (NEVER.has(key)) continue;
    if (typeof inner === 'string') {
      // A string under a name that says it is read, long enough to be a
      // sentence rather than a key, and not a placeholder nobody checked.
      if (!READABLE.has(key)) continue;
      const text = inner.trim();
      if (!text || text.includes(PLACEHOLDER_MARK)) continue;
      out.push(text);
      continue;
    }
    walk(inner, out, depth + 1);
  }
}

/**
 * A page's blocks as one passage per block.
 *
 * A long page is one document in the index, and that is how a page nobody
 * is looking for wins: Meilisearch's first rule is how many of the query's
 * words a document contains, and a page that says everything contains them
 * all. Round 8's example is exact: "Treba mi odluka za godišnji popis"
 * matched all four words somewhere on `/finansijski-direktor`, which put it
 * above the document called "Odluka o popisu".
 *
 * Cut into sections, the same page offers one passage that is about one
 * thing, which is what the article pages have always done. The index still
 * returns one hit per page, because `distinctAttribute` says so; what
 * changes is which page wins.
 *
 * A block's own heading becomes the section's heading, and its anchor, when
 * an editor gave it one, makes the hit open where the words are.
 */
export function sectionsOfBlocks(
  value: unknown,
): { heading: string; anchor: string; text: string }[] {
  if (!Array.isArray(value)) return [];

  const out: { heading: string; anchor: string; text: string }[] = [];
  for (const block of value) {
    if (!block || typeof block !== 'object') continue;
    const row = block as Record<string, unknown>;
    const text = textOfBlocks([row]);
    if (!text) continue;
    out.push({
      heading: typeof row.heading === 'string' ? row.heading : '',
      anchor: typeof row.anchor === 'string' ? row.anchor : '',
      text,
    });
  }
  return out;
}
