import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical';

/**
 * Seeded copy, and copy a visitor must never read.
 *
 * Every line the seed wrote to fill a page carries `[PLACEHOLDER]` and a
 * note saying what has to replace it. That mark is for Veljko and for the
 * admin, and it used to reach the public pages, which meant a visitor could
 * read an invented figure, an invented client or a sentence addressed to
 * the person building the site.
 *
 * So the mark is now also a rule: anything carrying it is shown in the
 * preview, where the person writing the page needs to see what is still
 * missing, and nowhere else. A heading goes quiet, a card drops out of its
 * list, a paragraph disappears from an article. Nothing is rewritten and
 * nothing is invented in its place: the page simply says less, truthfully,
 * until the real copy arrives.
 */
export const PLACEHOLDER_MARK = '[PLACEHOLDER]';

/**
 * The second mark: a sentence that is written, with a fact in it nobody has
 * confirmed. `[PROVERITI: rok je 60 dana]` stands in the text itself, so it
 * has no closing bracket here: what follows it is different every time.
 */
export const VERIFY_MARK = '[PROVERITI';

/** Is this text still a note to ourselves, in either of the two ways? */
export function isUnread(text: string): boolean {
  return text.includes(PLACEHOLDER_MARK) || text.includes(VERIFY_MARK);
}

/** Does this value, or anything inside it, carry the mark? */
export function hasPlaceholder(value: unknown): boolean {
  if (typeof value === 'string') return isUnread(value);
  if (Array.isArray(value)) return value.some(hasPlaceholder);
  if (value && typeof value === 'object') return Object.values(value).some(hasPlaceholder);
  return false;
}

/** A line of copy, or nothing where a visitor would have read the mark. */
export function publicText(value: string | null | undefined, preview: boolean): string | null {
  if (value === null || value === undefined) return null;
  if (preview || !isUnread(value)) return value;
  return null;
}

/** The rows of a list, without the ones that are still placeholders. */
export function publicRows<T>(rows: readonly T[], preview: boolean): T[] {
  if (preview) return [...rows];
  return rows.filter((row) => !hasPlaceholder(row));
}

/**
 * An article without its unwritten paragraphs. Each top-level block of the
 * document is kept or dropped whole, so a sentence is never cut in half,
 * and a document that was nothing but placeholders comes back empty.
 */
export function publicRichText(
  state: SerializedEditorState | null | undefined,
  preview: boolean,
): SerializedEditorState | null {
  if (!state) return null;
  if (preview) return state;
  const root = state.root as { children?: unknown[] } | undefined;
  if (!Array.isArray(root?.children)) return state;
  const children = root.children.filter((node) => !hasPlaceholder(node));
  if (children.length === 0) return null;
  if (children.length === root.children.length) return state;
  const kept = withText(children, root.children);
  if (kept.length === 0) return null;
  return { ...state, root: { ...state.root, children: kept } } as SerializedEditorState;
}

const levelOf = (node: unknown): number => {
  const { type, tag } = (node ?? {}) as { type?: string; tag?: string };
  return type === 'heading' ? Number((tag ?? 'h2').slice(1)) : 0;
};

/**
 * Without the headings whose every sentence was an unwritten one.
 *
 * A heading that had nothing under it in the first place is left: that is
 * how somebody wrote it, and not something this file took away.
 */
function withText(children: unknown[], all: unknown[]): unknown[] {
  const bare = (nodes: unknown[], at: number): boolean => {
    const level = levelOf(nodes[at]);
    const next = nodes[at + 1];
    return next === undefined || (levelOf(next) > 0 && levelOf(next) <= level);
  };
  let kept = children;
  // From the bottom up, so a heading over an emptied subheading goes too.
  for (let at = children.length - 1; at >= 0; at -= 1) {
    const node = children[at];
    if (levelOf(node) === 0 || !bare(kept, kept.indexOf(node))) continue;
    if (!bare(all, all.indexOf(node))) kept = kept.filter((one) => one !== node);
  }
  return kept;
}

/** Does this look like a Payload rich-text document? */
function isRichText(value: unknown): value is SerializedEditorState {
  return (
    !!value &&
    typeof value === 'object' &&
    'root' in value &&
    typeof (value as { root?: unknown }).root === 'object'
  );
}

/**
 * The fields of a row that may still be unwritten without taking the row
 * with them. A year and what happened in it is an entry of the history; the
 * sentences about it can follow.
 */
const MAY_WAIT: Record<string, readonly string[]> = { historyLine: ['text'] };

function withoutUnwritten(row: unknown, fields: readonly string[]): unknown {
  if (!row || typeof row !== 'object') return row;
  return Object.fromEntries(
    Object.entries(row).filter(([key, value]) => !(fields.includes(key) && hasPlaceholder(value))),
  );
}

/**
 * One section of a page, as a visitor may read it.
 *
 * A field that is still a placeholder is left out, a row that is still a
 * placeholder drops out of its list, and a list that had rows and has none
 * left takes the whole section with it: a heading over an empty space says
 * less than nothing. In the preview everything is shown exactly as it is
 * stored, because that is the screen where the gaps have to be visible.
 */
export function publicBlock<T extends Record<string, unknown>>(
  block: T,
  preview: boolean,
): T | null {
  if (preview) return block;

  const mayWait = MAY_WAIT[String(block.blockType)] ?? [];
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(block)) {
    if (typeof value === 'string') {
      if (!isUnread(value)) out[key] = value;
      continue;
    }
    if (Array.isArray(value)) {
      const rows = (value as unknown[])
        .map((row) => (mayWait.length > 0 ? withoutUnwritten(row, mayWait) : row))
        .filter((row) => !hasPlaceholder(row));
      if (value.length > 0 && rows.length === 0) return null;
      out[key] = rows;
      continue;
    }
    if (isRichText(value)) {
      const cleaned = publicRichText(value, false);
      if (!cleaned) return null;
      out[key] = cleaned;
      continue;
    }
    if (value && typeof value === 'object') {
      if (!hasPlaceholder(value)) out[key] = value;
      continue;
    }
    out[key] = value;
  }
  return out as T;
}

/** The catalogue as the browser gets it: a note to ourselves is not sent at all. */
export function withoutNotes<T>(messages: T): T {
  if (typeof messages === 'string') {
    return (messages.includes(PLACEHOLDER_MARK) ? '' : messages) as T;
  }
  if (Array.isArray(messages)) return messages.map(withoutNotes) as T;
  if (messages === null || typeof messages !== 'object') return messages;
  return Object.fromEntries(
    Object.entries(messages).map(([key, value]) => [key, withoutNotes(value)]),
  ) as T;
}
