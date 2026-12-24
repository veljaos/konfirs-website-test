import { isUnread } from '@/lib/blocks/placeholders';
import { writeAt, type FieldLike, type Leaf } from '@/lib/content-sheet/fields';
import { localizedLeaves, markOf, type Marks, type Row } from './marks';

/** One Serbian sentence to one English one. */
export type Table = Record<string, string>;

interface Node {
  type?: string;
  text?: string;
  children?: Node[];
  [key: string]: unknown;
}

/** The words of a sentence, with the space around them kept where it was. */
function sentence(table: Table, text: string, missing: string[]): string {
  const [, before = '', words = '', after = ''] = /^(\s*)([\s\S]*?)(\s*)$/.exec(text) ?? [];
  if (!words || isUnread(words)) return text;
  const found = table[words];
  if (found !== undefined) return `${before}${found}${after}`;
  // A number, a sign or an address reads the same in both.
  if (/\p{L}{2}/u.test(words) && !/^\S+@\S+$|^https?:\S+$/.test(words)) missing.push(words);
  return text;
}

function formatted(table: Table, value: unknown, missing: string[]): unknown {
  const visit = (node: Node): Node => ({
    ...node,
    ...(node.type === 'text' ? { text: sentence(table, node.text ?? '', missing) } : {}),
    ...(node.children ? { children: node.children.map(visit) } : {}),
  });
  const root = (value as { root?: Node } | null)?.root;
  return root ? { ...(value as object), root: visit(root) } : value;
}

/** A copy without the ids: the rows of the English page are its own rows. */
export function withoutIds(value: unknown, key = ''): unknown {
  if (Array.isArray(value)) return value.map((one) => withoutIds(one));
  if (!value || typeof value !== 'object' || key === 'root') return value;
  const out: Row = {};
  for (const [name, one] of Object.entries(value)) {
    if (name !== 'id') out[name] = withoutIds(one, name);
  }
  return out;
}

function valueAt(doc: Row, path: string): unknown {
  let here: unknown = doc;
  for (const step of path.split('.')) {
    const [, name, place] = /^([^[\]]+)(?:\[(\d+)[^\]]*\])?$/.exec(step) ?? [];
    here = (here as Row | undefined)?.[name ?? ''];
    if (place !== undefined) here = (here as unknown[] | undefined)?.[Number(place)];
  }
  return here;
}

/** Formatted text is judged by its sentences, anything else as it is. */
function partsOf(doc: Row, leaf: Leaf): string[] {
  if (leaf.kind !== 'rich') return [leaf.text];
  const out: string[] = [];
  const visit = (node: Node): void => {
    if (node.type === 'text' && node.text?.trim()) out.push(node.text);
    node.children?.forEach(visit);
  };
  const root = (valueAt(doc, leaf.path) as { root?: Node } | null | undefined)?.root;
  if (root) visit(root);
  return out;
}

export interface Translated {
  doc: Row;
  marks: Marks;
  /** Serbian the table has no English for. It stays Serbian. */
  missing: string[];
  /** Texts written, over nothing or over an earlier draft of ours. */
  written: number;
  /** English that somebody wrote by hand, left as it was. */
  theirs: number;
}

/**
 * The English of one document, out of the table.
 *
 * `mine` says whether an English text that is already there is one of our
 * own drafts. Anything else is somebody's work and stays.
 */
export function translate(
  collection: string,
  fields: FieldLike[],
  serbian: Row,
  english: Row,
  table: Table,
  mine: (text: string) => boolean,
): Translated {
  // A copy to the bottom: writing into a row of a list must not change the
  // document it is compared with afterwards.
  const doc: Row = structuredClone(english);
  const missing: string[] = [];
  const marks: Marks = {};
  let written = 0;
  let theirs = 0;

  const existing = localizedLeaves(collection, fields, english);
  // Left as it stands in Serbian is not written by hand either: a name, a
  // number, or a sentence the table had no English for.
  const serbianToo = new Set(
    localizedLeaves(collection, fields, serbian).flatMap((leaf) =>
      partsOf(serbian, leaf).map(markOf),
    ),
  );
  const ours = (leaf: Leaf): boolean =>
    mine(leaf.text) ||
    partsOf(english, leaf).every(
      (part) => mine(part) || isUnread(part) || serbianToo.has(markOf(part)),
    );
  /*
   * A page has its own sections in each language. Ours are laid out again
   * from the Serbian, so the two have the same sections in the same order;
   * a page with one sentence written by hand keeps all of its own.
   */
  const laidOut = new Set<string | undefined>();
  for (const field of fields) {
    const name = field.name;
    if (!name || !field.localized || (field.type !== 'blocks' && field.type !== 'array')) continue;
    const here = existing.filter((leaf) => leaf.path.startsWith(`${name}[`));
    if (here.some((leaf) => !ours(leaf))) {
      theirs += here.length;
      continue;
    }
    doc[name] = withoutIds(serbian[name]);
    laidOut.add(name);
  }

  const now = new Map(existing.map((leaf) => [leaf.path, leaf]));
  const kept = new Set(
    fields
      .filter((field) => field.localized && !laidOut.has(field.name))
      .map((field) => field.name),
  );
  for (const leaf of localizedLeaves(collection, fields, serbian)) {
    const top = /^[^.[]+/.exec(leaf.path)![0];
    const whole = fields.find((one) => one.name === top);
    if (whole && (whole.type === 'blocks' || whole.type === 'array') && kept.has(top)) continue;
    const list = whole?.localized && (whole.type === 'blocks' || whole.type === 'array');
    const had = list ? undefined : now.get(leaf.path);
    if (had !== undefined && !ours(had)) {
      theirs += 1;
      continue;
    }
    const before = missing.length;
    const value = valueAt(serbian, leaf.path);
    const next =
      leaf.kind === 'rich'
        ? formatted(table, value, missing)
        : typeof value === 'string'
          ? sentence(table, value, missing)
          : value;
    // Not translated at all: no English is better than Serbian called
    // English. Inside a section of a page there is a place to fill either way.
    if (missing.length > before && !list) continue;
    if (!writeAt(doc, leaf.path, next)) continue;
    written += 1;
  }

  const from = new Map(
    localizedLeaves(collection, fields, serbian).map((leaf) => [leaf.path, leaf.text]),
  );
  for (const leaf of localizedLeaves(collection, fields, doc)) {
    const source = from.get(leaf.path);
    if (source === undefined || isUnread(source) || source === leaf.text) continue;
    if (now.get(leaf.path)?.text === leaf.text && !ours(leaf)) continue;
    const key = markOf(leaf.text);
    marks[key] = [...new Set([...(marks[key] ?? []), markOf(source)])];
  }
  return { doc, marks, missing, written, theirs };
}
